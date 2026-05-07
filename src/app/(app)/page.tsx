import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CircleDot,
  Clock3,
  PackageCheck,
  RefreshCcw,
  Sparkles,
  Truck,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { OrbitMetrics } from "@/components/dashboard/orbit-metrics";
import { Sparkline } from "@/components/dashboard/sparkline";
import {
  activity,
  catalog,
  mechanics,
  purchaseOrders,
  receivingQueue,
  teamPosts,
  vendors,
  workshopTickets,
} from "@/lib/fixtures/data";
import { formatCurrency, formatNumber, formatRelative } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function DashboardPage() {
  const openPOs = purchaseOrders.filter((p) => p.status !== "closed" && p.status !== "received");
  const openValue = openPOs.reduce((s, p) => s + p.totalCents, 0);
  const overdue = purchaseOrders.filter((p) => p.status === "overdue");
  const lowStock = catalog.filter((p) => p.onHand <= p.reorderPoint);
  const arrivingThisWeek = receivingQueue.length;

  return (
    <>
      <Topbar
        title="Dashboard"
        subtitle="Zion Cyclery · Springdale, UT — Thursday, May 7"
      />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="dashboard"
          collapsedLabel="Today's orbit across your shop"
          collapsedHint={`${formatCurrency(openValue)} open · ${arrivingThisWeek} arriving · ${overdue.length} overdue`}
        >
          <PageHeader
            eyebrow="Command Center"
            title={
              <>
                Today&apos;s <em className="font-display italic text-lavender-600">orbit</em> across your shop
              </>
            }
            description="Purchasing, receiving, and inventory in one frame. Everything below is live across your three locations and synced with Lightspeed every 15 minutes."
            actions={
              <>
                <Button variant="secondary" size="sm">
                  <RefreshCcw className="size-3.5" /> Sync now
                </Button>
                <Button variant="primary" size="sm">
                  <Sparkles className="size-3.5" /> Brief me
                </Button>
              </>
            }
          />

          {/* Orbit hero */}
          <OrbitMetrics
            centerLabel="Open PO Value"
            centerValue={formatCurrency(openValue)}
            centerHint={`across ${openPOs.length} active orders`}
            satellites={[
              { label: "Arriving this week", value: String(arrivingThisWeek), delta: 14.2, hint: "vs last week" },
              { label: "Low-stock SKUs", value: String(lowStock.length), delta: -8.0, hint: "below reorder point" },
              { label: "Overdue POs", value: String(overdue.length), delta: 0, hint: "needs follow-up" },
              { label: "Sell-through 7d", value: "62%", delta: 4.1, hint: "MTD vs LMTD" },
            ]}
          />
        </CollapsibleOverview>

        {/* Row: today's plan + integrations */}
        <div className="mt-8 grid grid-cols-12 gap-6">
          <Card className="col-span-12 lg:col-span-8">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle>Today's plan</CardTitle>
                <CardDescription>
                  Your queue, ordered by what most affects this week's revenue.
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/purchase-orders">
                  Open all <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <ol className="divide-y divide-[var(--color-border)]">
                <PlanRow
                  icon={<AlertTriangle className="size-4 text-danger-500" />}
                  title="Follow up with Specialized on PO-2104"
                  meta="Overdue · 2 × Stumpjumper EVO Comp · $8,600 floor stock"
                  cta="Email rep"
                  tone="danger"
                />
                <PlanRow
                  icon={<PackageCheck className="size-4 text-lavender-600" />}
                  title="Receive PO-2107 from QBP — 2 of 4 lines posted"
                  meta="Spring tune-up restock · MAIN · 3 bins on dock"
                  cta="Resume receiving"
                  tone="lavender"
                />
                <PlanRow
                  icon={<Truck className="size-4 text-ink-500" />}
                  title="Confirm SRAM AXS dispatch (PO-2108)"
                  meta="Sent Mon · ETA Sat May 9 · supply price holds for 14 days"
                  cta="View PO"
                  tone="neutral"
                />
                <PlanRow
                  icon={<CircleDot className="size-4 text-warning-500" />}
                  title="Restock GP5000 700×28 at Kanab"
                  meta="Velocity 7.6/wk · only 3 days of cover at KAN"
                  cta="Draft transfer"
                  tone="warning"
                />
                <PlanRow
                  icon={<CalendarClock className="size-4 text-ink-500" />}
                  title="Cycle count: Drivetrain — Workshop"
                  meta="Last counted 38 days ago · 142 SKUs in scope"
                  cta="Schedule"
                  tone="neutral"
                />
              </ol>
            </CardContent>
          </Card>

          <Card className="col-span-12 lg:col-span-4">
            <CardHeader>
              <CardTitle>Lightspeed sync</CardTitle>
              <CardDescription>Status across X-Series entities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <SyncRow label="Products" count={412} status="ok" lastAt="6 min ago" />
              <SyncRow label="Inventory by outlet" count={1247} status="ok" lastAt="6 min ago" />
              <SyncRow label="Suppliers" count={28} status="ok" lastAt="2 hr ago" />
              <SyncRow label="Sales (read-only)" count={94} status="ok" lastAt="just now" />
              <SyncRow label="Stock orders → write-back" count={0} status="off" lastAt="—" />
              <Separator className="my-3" />
              <div className="flex items-center justify-between">
                <div className="text-xs text-ink-400">Connected as Zion Cyclery · X-Series</div>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/integrations">Manage</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row: top movers + activity */}
        <div className="mt-6 grid grid-cols-12 gap-6">
          <Card className="col-span-12 xl:col-span-7">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle>Top movers — last 7 days</CardTitle>
                <CardDescription>Velocity by SKU across all outlets</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/catalog">
                  Catalog <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="divide-y divide-[var(--color-border)]">
                {catalog
                  .slice()
                  .sort((a, b) => b.velocity - a.velocity)
                  .slice(0, 5)
                  .map((p, i) => (
                    <li key={p.id} className="flex items-center gap-4 py-3 first:pt-1 last:pb-1">
                      <div
                        className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] text-white font-display text-sm"
                        style={{
                          background: `linear-gradient(135deg, ${p.imagePalette[0]} 0%, ${p.imagePalette[1]} 100%)`,
                        }}
                        aria-hidden
                      >
                        {p.brand[0]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-ink-800">
                            {p.name}
                          </span>
                          {p.externalSource === "lightspeed" && (
                            <Badge variant="lavender" className="shrink-0">
                              <CircleDot className="size-2.5" /> Lightspeed
                            </Badge>
                          )}
                        </div>
                        <div className="truncate text-xs text-ink-400">
                          {p.brand} · {p.sku}
                        </div>
                      </div>
                      <Sparkline
                        values={pseudoSeries(p.id, 14, p.trend)}
                        className="hidden md:block w-24"
                      />
                      <div className="w-24 text-right">
                        <div className="text-sm font-semibold tabular-nums text-ink-800">
                          {p.velocity.toFixed(1)}
                          <span className="text-xs text-ink-400">/wk</span>
                        </div>
                        <div className="text-[11px] text-ink-400">
                          {formatNumber(p.onHand)} on hand
                        </div>
                      </div>
                      <ArrowUpRight className="hidden md:block size-4 text-ink-300" />
                      {/* index for layout balance only */}
                      <span className="sr-only">{i + 1}</span>
                    </li>
                  ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="col-span-12 xl:col-span-5">
            <CardHeader>
              <CardTitle>Activity</CardTitle>
              <CardDescription>Last 24 hours across the shop</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="space-y-4">
                {activity.slice(0, 6).map((a) => (
                  <li key={a.id} className="flex gap-3">
                    <Avatar className="size-7 bg-ink-100 text-ink-700">
                      <AvatarFallback className="text-[10px]">
                        {a.actor.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 leading-snug">
                      <div className="text-sm text-ink-800">{a.message}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-400">
                        <Clock3 className="size-3" />
                        {formatRelative(a.at)}
                        <span>·</span>
                        <span>{a.actor.name}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Row: vendor cards */}
        <div className="mt-6">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="font-display text-xl tracking-tight text-ink-900">
                Vendors in flight
              </h2>
              <p className="text-sm text-ink-400">
                Active orders, lead time, and reliability.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/suppliers">
                All suppliers <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {vendors.slice(0, 4).map((v) => {
              const open = purchaseOrders.filter((p) => p.vendorId === v.id && p.status !== "closed");
              const reliability = 92 - (v.id.charCodeAt(2) % 9);
              return (
                <Card key={v.id} className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-100 to-periwinkle-200 text-sm font-semibold text-lavender-700">
                      {v.shortCode.slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink-800">
                        {v.name}
                      </div>
                      <div className="truncate text-[11px] text-ink-400">
                        Lead {v.leadTimeDays}d · {open.length} open PO
                        {open.length === 1 ? "" : "s"}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span className="text-ink-400">On-time fill rate</span>
                      <span className="font-medium tabular-nums text-ink-700">
                        {reliability}%
                      </span>
                    </div>
                    <Progress value={reliability} tone={reliability >= 90 ? "success" : reliability >= 80 ? "lavender" : "warning"} />
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Workshop + Team Board row */}
        <div className="mt-6 grid grid-cols-12 gap-6">
          <Card className="col-span-12 xl:col-span-7 overflow-hidden">
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>Workshop · today</CardTitle>
                <CardDescription>
                  Service tickets across the bench, including shop-fleet repairs.
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/workshop">
                  Open board <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="mb-4 grid grid-cols-3 divide-x divide-[var(--color-border)] text-center">
                <WorkshopStat
                  label="ASAP"
                  value={String(workshopTickets.filter(t => t.priority === 'asap' && t.status !== 'done').length)}
                  tone="danger"
                />
                <WorkshopStat
                  label="On bench"
                  value={String(workshopTickets.filter(t => t.status === 'working').length)}
                  tone="lavender"
                />
                <WorkshopStat
                  label="Done today"
                  value={String(workshopTickets.filter(t => t.status === 'done').length)}
                  tone="success"
                />
              </div>
              <ul className="divide-y divide-[var(--color-border)]">
                {workshopTickets
                  .filter(t => t.status !== 'done')
                  .sort((a, b) => {
                    const order = { asap: 0, urgent: 1, normal: 2 } as const;
                    return order[a.priority] - order[b.priority];
                  })
                  .slice(0, 4)
                  .map((t) => {
                    const m = mechanics.find(x => x.id === t.mechanicId);
                    return (
                      <li key={t.id} className="flex items-center gap-3 py-2.5 first:pt-0">
                        <span
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            t.priority === 'asap' ? 'bg-danger-500'
                              : t.priority === 'urgent' ? 'bg-warning-500'
                              : 'bg-lavender-400'
                          )}
                        />
                        <span className="font-mono text-[11px] text-lavender-700 shrink-0">
                          {t.ticketNumber}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-ink-800">
                          {t.issue}
                        </span>
                        <span className="hidden md:inline truncate max-w-[140px] text-[11px] text-ink-400">
                          {t.bike.name}
                        </span>
                        {m ? (
                          <span className="grid size-6 place-items-center rounded-full bg-lavender-100 text-[10px] font-semibold text-lavender-700">
                            {m.initials}
                          </span>
                        ) : (
                          <Badge variant="warning" className="text-[10px]">Unassigned</Badge>
                        )}
                      </li>
                    );
                  })}
              </ul>
            </CardContent>
          </Card>

          <Card className="col-span-12 xl:col-span-5">
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>Team board</CardTitle>
                <CardDescription>
                  {teamPosts.length} new shop-floor ideas this week.
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/team-board">
                  Open <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="space-y-3">
                {[...teamPosts]
                  .sort((a, b) => b.upvotes - a.upvotes)
                  .slice(0, 3)
                  .map((p) => (
                    <li key={p.id} className="flex items-start gap-3">
                      <div className="grid size-8 shrink-0 place-items-center rounded-md border border-[var(--color-border)] bg-[color:var(--color-card-strong)] text-xs font-semibold tabular-nums text-lavender-700">
                        {p.upvotes}
                      </div>
                      <div className="min-w-0 flex-1 leading-snug">
                        <p className="line-clamp-2 text-sm text-ink-800">{p.body}</p>
                        <div className="mt-0.5 text-[11px] text-ink-400">
                          {p.anonymous ? 'Anonymous' : p.author.name} · {formatRelative(p.createdAt)}
                        </div>
                      </div>
                    </li>
                  ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 mb-2 flex items-center justify-center gap-2 text-xs text-ink-300">
          <CircleDot className="size-3 text-lavender-400" />
          Kolob v0.1 — Phase A preview, fixtures only
        </div>
      </main>
    </>
  );
}

function PlanRow({
  icon,
  title,
  meta,
  cta,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  meta: string;
  cta: string;
  tone: "lavender" | "danger" | "warning" | "neutral";
}) {
  const toneCls: Record<typeof tone, string> = {
    lavender: "bg-lavender-50 text-lavender-700 hover:bg-lavender-100",
    danger: "bg-danger-50 text-danger-700 hover:bg-danger-50/80",
    warning: "bg-warning-50 text-warning-700 hover:bg-warning-50/80",
    neutral: "bg-ink-100 text-ink-700 hover:bg-ink-100/80",
  } as const;
  return (
    <li className="flex items-center gap-4 py-3 first:pt-1 last:pb-1">
      <div className="grid size-9 place-items-center rounded-[var(--radius-md)] bg-[color:var(--color-card-strong)] shadow-sm border border-[var(--color-border)]">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-ink-800">{title}</div>
        <div className="truncate text-xs text-ink-400">{meta}</div>
      </div>
      <button
        className={cn(
          "inline-flex h-8 items-center rounded-[var(--radius-sm)] px-3 text-xs font-medium transition-colors",
          toneCls[tone]
        )}
      >
        {cta}
      </button>
    </li>
  );
}

function SyncRow({
  label,
  count,
  status,
  lastAt,
}: {
  label: string;
  count: number;
  status: "ok" | "off" | "warn";
  lastAt: string;
}) {
  const dot =
    status === "ok"
      ? "bg-success-500 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]"
      : status === "warn"
      ? "bg-warning-500 shadow-[0_0_0_3px_rgba(245,158,11,0.18)]"
      : "bg-ink-200";
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={cn("size-2 rounded-full", dot)} />
        <div className="min-w-0">
          <div className="truncate text-sm text-ink-800">{label}</div>
          <div className="truncate text-[11px] text-ink-400">
            {status === "off" ? "Phase 2 — write-back disabled" : `Last sync ${lastAt}`}
          </div>
        </div>
      </div>
      <div className="text-sm tabular-nums text-ink-700">
        {formatNumber(count)}
      </div>
    </div>
  );
}

function WorkshopStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "danger" | "lavender" | "success";
}) {
  const cls = {
    danger: "text-danger-700",
    lavender: "text-lavender-600",
    success: "text-success-700",
  }[tone];
  return (
    <div className="px-2">
      <div className={cn("font-display text-2xl tabular-nums", cls)}>{value}</div>
      <div className="text-[11px] uppercase tracking-[0.12em] text-ink-400">
        {label}
      </div>
    </div>
  );
}

function pseudoSeries(seed: string, n: number, trend: number) {
  // deterministic sparkline data
  const out: number[] = [];
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  let v = 50 + (s % 30);
  for (let i = 0; i < n; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const jitter = ((s % 21) - 10) * 0.6;
    v += jitter + trend * 1.6;
    out.push(Math.max(8, v));
  }
  return out;
}

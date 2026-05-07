import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  ArrowDownToLine,
  CalendarRange,
  Filter,
  Plus,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { POStatusBadge } from "@/components/status/po-status-badge";
import { POListRow } from "@/components/po/po-list-row";
import { locations, purchaseOrders, vendors } from "@/lib/fixtures/data";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function PurchaseOrdersPage() {
  const totalOpen = purchaseOrders
    .filter((p) => !["closed", "received"].includes(p.status))
    .reduce((s, p) => s + p.totalCents, 0);
  const overdueCount = purchaseOrders.filter((p) => p.status === "overdue").length;
  const partialCount = purchaseOrders.filter((p) => p.status === "partial").length;
  const draftCount = purchaseOrders.filter((p) => p.status === "draft").length;

  return (
    <>
      <Topbar
        title="Purchase Orders"
        subtitle={`${purchaseOrders.length} orders · ${formatCurrency(totalOpen)} open`}
      />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="po-list"
          collapsedLabel="Every order, in one rhythm"
          collapsedHint={`${formatCurrency(totalOpen)} open · ${overdueCount} overdue · ${partialCount} partial · ${draftCount} drafts`}
        >
          <PageHeader
            eyebrow="Purchasing"
            title="Every order, in one rhythm"
            description="Draft, send, partial-receive, and close — including consignment lines and Lightspeed-synced supply pricing."
            actions={
              <>
                <Button variant="secondary" size="sm">
                  <ArrowDownToLine className="size-3.5" /> Import CSV
                </Button>
                <Button variant="primary" size="sm">
                  <Plus className="size-3.5" /> New PO
                </Button>
              </>
            }
          />

          {/* KPI strip */}
          <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <KpiTile label="Open value" value={formatCurrency(totalOpen)} hint="across active POs" />
            <KpiTile label="Overdue" value={String(overdueCount)} hint="needs vendor follow-up" tone={overdueCount ? "danger" : "neutral"} />
            <KpiTile label="Partial receives" value={String(partialCount)} hint="awaiting completion" tone="warning" />
            <KpiTile label="Drafts" value={String(draftCount)} hint="not yet sent" />
          </div>
        </CollapsibleOverview>

        <Card>
          <div className="flex flex-wrap items-center gap-3 border-b border-[var(--color-border)] px-4 py-3">
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="receiving">Receiving</TabsTrigger>
                <TabsTrigger value="overdue">Overdue</TabsTrigger>
                <TabsTrigger value="closed">Closed</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <div className="relative">
                <Input placeholder="Search PO #, SKU, supplier…" className="w-64 pl-3" />
              </div>
              <Button variant="secondary" size="sm">
                <Filter className="size-3.5" /> Vendor
              </Button>
              <Button variant="secondary" size="sm">
                <CalendarRange className="size-3.5" /> Date
              </Button>
              <Button variant="ghost" size="icon" aria-label="View options">
                <SlidersHorizontal className="size-4" />
              </Button>
            </div>
          </div>

          <CardContent className="p-0">
            {/* Mobile card list */}
            <ul className="divide-y divide-[var(--color-border)] md:hidden">
              {purchaseOrders.map((po) => {
                const vendor = vendors.find((v) => v.id === po.vendorId);
                const location = locations.find((l) => l.id === po.locationId);
                const expectedQty = po.lines.reduce((s, l) => s + l.expectedQty, 0);
                const receivedQty = po.lines.reduce((s, l) => s + l.receivedQty, 0);
                const fillPct = expectedQty ? Math.round((receivedQty / expectedQty) * 100) : 0;
                return (
                  <li key={po.id}>
                    <Link
                      href={`/purchase-orders/${po.id}`}
                      className="flex flex-col gap-2 p-4 transition-colors hover:bg-lavender-500/[0.04] active:bg-lavender-500/[0.08]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[12px] font-medium text-lavender-700">
                          {po.number}
                        </span>
                        <POStatusBadge status={po.status} />
                        {po.priority !== "standard" && (
                          <Badge variant={po.priority === "rush" ? "danger" : "warning"} className="capitalize">
                            {po.priority}
                          </Badge>
                        )}
                        <span className="ml-auto font-medium tabular-nums text-ink-800">
                          {formatCurrency(po.totalCents)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-gradient-to-br from-lavender-100 to-periwinkle-200 text-[10px] font-semibold text-lavender-700">
                          {vendor?.shortCode.slice(0, 2)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm text-ink-800">{vendor?.name}</div>
                          <div className="truncate text-[11px] text-ink-400">
                            {location?.shortCode} · {location?.city} · expected {formatDate(po.expectedAt, { month: "short", day: "numeric" })}
                          </div>
                        </div>
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink-100 text-[10px] font-semibold text-ink-700">
                          {po.buyer.initials}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] tabular-nums text-ink-500">
                          {fillPct}% filled · {po.lines.length} line{po.lines.length === 1 ? "" : "s"}
                        </span>
                        <span className="ml-auto h-1.5 w-24 overflow-hidden rounded-full bg-lavender-500/25 ring-1 ring-inset ring-lavender-500/20">
                          <span
                            className={cn(
                              "block h-full rounded-full",
                              fillPct === 100
                                ? "bg-success-500"
                                : "bg-gradient-to-r from-lavender-400 to-lavender-600"
                            )}
                            style={{ width: `${fillPct}%` }}
                          />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Desktop / tablet table */}
            <Table className="hidden md:table">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-32">PO</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Outlet</TableHead>
                  <TableHead className="text-right">Lines</TableHead>
                  <TableHead className="text-right">Filled</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Expected</TableHead>
                  <TableHead className="w-24">Buyer</TableHead>
                  <TableHead className="w-8"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchaseOrders.map((po) => {
                  const vendor = vendors.find((v) => v.id === po.vendorId);
                  const location = locations.find((l) => l.id === po.locationId);
                  const expectedQty = po.lines.reduce((s, l) => s + l.expectedQty, 0);
                  const receivedQty = po.lines.reduce((s, l) => s + l.receivedQty, 0);
                  const fillPct = expectedQty ? Math.round((receivedQty / expectedQty) * 100) : 0;
                  return (
                    <POListRow id={po.id} key={po.id} className="group">
                      <TableCell>
                        <Link
                          href={`/purchase-orders/${po.id}`}
                          className="font-mono text-[12px] font-medium text-lavender-700 hover:underline"
                        >
                          {po.number}
                        </Link>
                        {po.priority !== "standard" && (
                          <Badge
                            variant={po.priority === "rush" ? "danger" : "warning"}
                            className="ml-2 capitalize"
                          >
                            {po.priority}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="grid size-7 place-items-center rounded-md bg-gradient-to-br from-lavender-100 to-periwinkle-200 text-[10px] font-semibold text-lavender-700">
                            {vendor?.shortCode.slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm text-ink-800">{vendor?.name}</div>
                            <div className="truncate text-[11px] text-ink-400">
                              {vendor?.shortCode} · lead {vendor?.leadTimeDays}d
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <POStatusBadge status={po.status} />
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-ink-700">{location?.shortCode}</span>
                        <span className="ml-1 text-[11px] text-ink-400">{location?.city}</span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-ink-700">
                        {po.lines.length}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className={cn(
                              "tabular-nums",
                              fillPct === 100 ? "text-success-700" : "text-ink-700"
                            )}
                          >
                            {fillPct}%
                          </span>
                          <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-lavender-500/25 ring-1 ring-inset ring-lavender-500/20 md:inline-block">
                            <span
                              className={cn(
                                "block h-full rounded-full",
                                fillPct === 100
                                  ? "bg-success-500"
                                  : "bg-gradient-to-r from-lavender-400 to-lavender-600"
                              )}
                              style={{ width: `${fillPct}%` }}
                            />
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium text-ink-800">
                        {formatCurrency(po.totalCents)}
                      </TableCell>
                      <TableCell className="text-sm text-ink-500">
                        {formatDate(po.expectedAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="grid size-6 place-items-center rounded-full bg-ink-100 text-[10px] font-semibold text-ink-700">
                            {po.buyer.initials}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="w-8 text-right">
                        <ChevronRight className="ml-auto size-4 text-ink-300 transition-all group-hover:translate-x-0.5 group-hover:text-lavender-500" />
                      </TableCell>
                    </POListRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="mt-6 flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-lavender-200 bg-lavender-50/40 px-4 py-3 text-sm text-lavender-700">
          <Sparkles className="size-4" />
          <span className="text-balance">
            Kolob can suggest reorders nightly based on velocity, lead time, and Lightspeed sales — toggle on once your sync has 14 days of history.
          </span>
        </div>
      </main>
    </>
  );
}

function KpiTile({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "neutral" | "warning" | "danger";
}) {
  const accent =
    tone === "danger"
      ? "from-danger-500/30 via-danger-500/10 to-danger-500/[0.04] border-danger-500/45"
      : tone === "warning"
      ? "from-warning-500/30 via-warning-500/10 to-warning-500/[0.04] border-warning-500/45"
      : "from-lavender-500/15 via-lavender-500/6 to-lavender-500/[0.02] border-lavender-500/25";
  return (
    <div className={cn("rounded-[var(--radius-lg)] border bg-[color:var(--color-card)] bg-gradient-to-br p-4", accent)}>
      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
        {label}
      </div>
      <div className="mt-1 font-display text-[1.8rem] leading-none text-ink-900">
        {value}
      </div>
      <div className="mt-1 text-xs text-ink-500">{hint}</div>
    </div>
  );
}

import * as React from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCheck,
  Clock,
  PackageOpen,
  ScanBarcode,
  ScanLine,
  Truck,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { receivingQueue } from "@/lib/fixtures/data";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/cn";

const statusConfig = {
  awaiting: {
    label: "Awaiting",
    icon: Clock,
    badge: "neutral" as const,
    accent: "from-ink-100 to-transparent",
  },
  "in-progress": {
    label: "Receiving",
    icon: PackageOpen,
    badge: "lavender" as const,
    accent: "from-lavender-100 to-transparent",
  },
  blocked: {
    label: "Blocked",
    icon: AlertTriangle,
    badge: "danger" as const,
    accent: "from-danger-50 to-transparent",
  },
  overshort: {
    label: "Over/Short",
    icon: AlertTriangle,
    badge: "warning" as const,
    accent: "from-warning-50 to-transparent",
  },
};

export default function ReceivingPage() {
  const inProgress = receivingQueue.filter((r) => r.status === "in-progress");
  const awaiting = receivingQueue.filter((r) => r.status === "awaiting");
  const issues = receivingQueue.filter((r) => r.status === "blocked" || r.status === "overshort");

  return (
    <>
      <Topbar
        title="Receiving"
        subtitle={`${receivingQueue.length} on the dock · MAIN, KAN, WS`}
      />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="receiving"
          collapsedLabel="The dock — at a glance"
          collapsedHint={`${inProgress.length} in progress · ${awaiting.length} awaiting · ${issues.length} issues`}
        >
          <PageHeader
            eyebrow="Inbound"
            title="The dock — at a glance"
            description="Scan-and-receive against POs across all outlets. Partial receives, putaway, and over/short reconciliation are first-class."
            actions={
              <>
                <Button variant="secondary" size="sm">
                  <ScanBarcode className="size-3.5" /> Pair scanner
                </Button>
                <Button variant="primary" size="sm">
                  <ScanLine className="size-3.5" /> Start blind receive
                </Button>
              </>
            }
          />

          {/* Summary tiles */}
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <SummaryTile icon={<PackageOpen className="size-4" />} label="In progress" value={inProgress.length} hint="being received now" tone="lavender" />
            <SummaryTile icon={<Clock className="size-4" />} label="Awaiting" value={awaiting.length} hint="ready when you are" />
            <SummaryTile icon={<AlertTriangle className="size-4" />} label="Issues" value={issues.length} hint="blocked or over/short" tone={issues.length ? "warning" : "neutral"} />
            <SummaryTile icon={<CheckCheck className="size-4" />} label="Today's receives" value={11} hint="lines logged so far" tone="success" />
          </div>
        </CollapsibleOverview>

        <div className="grid grid-cols-12 gap-6">
          {/* Queue */}
          <div className="col-span-12 xl:col-span-8 space-y-4">
            {receivingQueue.map((r) => {
              const cfg = statusConfig[r.status];
              const Icon = cfg.icon;
              const pct = r.totalLines ? Math.round((r.receivedLines / r.totalLines) * 100) : 0;
              return (
                <Card key={r.id} className="overflow-hidden">
                  <div className={cn("h-1 w-full bg-gradient-to-r", cfg.accent)} />
                  <div className="flex flex-col gap-4 p-5 md:flex-row md:items-center">
                    <div className="grid size-12 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[color:var(--color-card-strong)] shadow-sm border border-[var(--color-border)]">
                      <Icon className={cn(
                        "size-5",
                        r.status === "in-progress" ? "text-lavender-600" :
                        r.status === "blocked" ? "text-danger-500" :
                        r.status === "overshort" ? "text-warning-500" :
                        "text-ink-500"
                      )} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-medium text-lavender-700">
                          {r.poNumber}
                        </span>
                        <Badge variant={cfg.badge}>{cfg.label}</Badge>
                        {r.priority === "rush" && <Badge variant="danger">Rush</Badge>}
                        {r.priority === "urgent" && <Badge variant="warning">Urgent</Badge>}
                      </div>
                      <div className="mt-1 text-sm font-medium text-ink-800">
                        {r.vendor}
                      </div>
                      <div className="mt-0.5 text-[11px] text-ink-400">
                        Arrived {formatRelative(r.arrived)} · {r.bins} bin{r.bins === 1 ? "" : "s"} on dock
                      </div>
                    </div>

                    <div className="w-full md:w-56">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span className="text-ink-400">
                          {r.receivedLines}/{r.totalLines} lines
                        </span>
                        <span className="font-medium tabular-nums text-ink-700">{pct}%</span>
                      </div>
                      <Progress value={pct} tone={
                        r.status === "blocked" ? "danger" :
                        r.status === "overshort" ? "warning" :
                        r.status === "in-progress" ? "lavender" :
                        "lavender"
                      } />
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button variant="ghost" size="sm">View PO</Button>
                      <Button
                        variant={r.status === "blocked" ? "danger" : "primary"}
                        size="sm"
                      >
                        {r.status === "in-progress" ? "Resume" :
                         r.status === "blocked" ? "Resolve" :
                         r.status === "overshort" ? "Reconcile" :
                         "Begin"}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Right rail */}
          <div className="col-span-12 xl:col-span-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Putaway suggestions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0 text-sm">
                <PutawayRow
                  sku="QBP-CN-HG901-11"
                  product="Shimano XTR HG-901 Chain · 24 ea"
                  bin="MAIN · A-12"
                />
                <PutawayRow
                  sku="QBP-CS-XT-1130"
                  product="XT M8100 Cassette · 8 ea"
                  bin="MAIN · A-14"
                />
                <PutawayRow
                  sku="GIRO-MIPS-TRAIL"
                  product="Manifest Spherical · 6 ea"
                  bin="KAN · H-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Today's flow</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <FlowStep step={1} title="Verify carton count" sub="Match BOL to dock count" done />
                <FlowStep step={2} title="Scan & receive" sub="Lines auto-match by SKU" done />
                <FlowStep step={3} title="Putaway by outlet" sub="MAIN, KAN, WS bins" active />
                <FlowStep step={4} title="Reconcile over/short" sub="Vendor credit memo if needed" />
                <FlowStep step={5} title="Close PO" sub="Lightspeed inventory sync" />
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-lavender-50 to-periwinkle-100/40 border-lavender-200">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-lavender-700">
                  <Truck className="size-3.5" /> Lightspeed sync
                </div>
                <p className="mt-2 text-sm text-ink-700">
                  Closing a fully-received PO will push <strong>inventory adjustments</strong> back to Lightspeed once write-back is enabled.
                </p>
                <Separator className="my-3 bg-lavender-200/60" />
                <div className="text-[11px] text-ink-500">
                  Phase 2 — currently read-only.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}

function SummaryTile({
  icon,
  label,
  value,
  hint,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  tone?: "lavender" | "success" | "warning" | "neutral";
}) {
  const tones = {
    lavender: "from-lavender-500/22 via-lavender-500/8 to-lavender-500/[0.04] border-lavender-300/40",
    success: "from-success-500/25 via-success-500/8 to-success-500/[0.04] border-success-500/40",
    warning: "from-warning-500/30 via-warning-500/10 to-warning-500/[0.04] border-warning-500/45",
    neutral: "from-lavender-500/15 via-lavender-500/6 to-lavender-500/[0.02] border-lavender-500/25",
  };
  const iconColor = {
    lavender: "text-lavender-600",
    success: "text-success-700",
    warning: "text-warning-700",
    neutral: "text-ink-500",
  }[tone];
  return (
    <div className={cn("rounded-[var(--radius-lg)] border bg-[color:var(--color-card)] bg-gradient-to-br p-4", tones[tone])}>
      <div className={cn("inline-flex size-7 items-center justify-center rounded-md bg-[color:var(--color-card-strong)] shadow-sm", iconColor)}>
        {icon}
      </div>
      <div className="mt-3 font-display text-[1.8rem] leading-none text-ink-900">
        {value}
      </div>
      <div className="mt-0.5 text-sm font-medium text-ink-700">{label}</div>
      <div className="text-xs text-ink-400">{hint}</div>
    </div>
  );
}

function PutawayRow({ sku, product, bin }: { sku: string; product: string; bin: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="truncate text-sm text-ink-800">{product}</div>
        <div className="truncate text-[11px] font-mono text-ink-400">{sku}</div>
      </div>
      <Badge variant="outline" className="shrink-0 font-mono">
        <Boxes className="size-2.5" /> {bin}
      </Badge>
    </div>
  );
}

function FlowStep({
  step,
  title,
  sub,
  done,
  active,
}: {
  step: number;
  title: string;
  sub: string;
  done?: boolean;
  active?: boolean;
}) {
  return (
    <div className="flex gap-3 py-2 first:pt-0 last:pb-0">
      <div
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full border text-[10px] font-semibold",
          done
            ? "bg-success-500 border-success-500 text-white"
            : active
            ? "bg-lavender-500 border-lavender-500 text-white shadow-[0_0_0_4px_rgba(157,123,255,0.18)]"
            : "border-[var(--color-border)] bg-[color:var(--color-card-strong)] text-ink-400"
        )}
      >
        {done ? <CheckCheck className="size-3" /> : step}
      </div>
      <div className="leading-tight">
        <div className={cn("text-sm font-medium", done ? "text-ink-500 line-through" : "text-ink-800")}>
          {title}
        </div>
        <div className="text-[11px] text-ink-400">{sub}</div>
      </div>
    </div>
  );
}

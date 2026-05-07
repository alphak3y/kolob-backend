import * as React from "react";
import {
  CheckCircle2,
  Hammer,
  Plus,
  ScanBarcode,
  Sparkles,
  Users,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { WorkshopBoard } from "@/components/workshop/workshop-board";
import { mechanics, workshopTickets } from "@/lib/fixtures/data";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function WorkshopPage() {
  const working = workshopTickets.filter((t) => t.status === "working");
  const waiting = workshopTickets.filter((t) => t.status === "waiting");
  const done = workshopTickets.filter((t) => t.status === "done");
  const asap = workshopTickets.filter((t) => t.priority === "asap" && t.status !== "done").length;
  const unassigned = workshopTickets.filter((t) => t.mechanicId === null && t.status !== "done").length;
  const wipCents = workshopTickets
    .filter((t) => t.status !== "done")
    .reduce((s, t) => s + (t.laborEstimateCents ?? 0) + (t.partsCents ?? 0), 0);

  return (
    <>
      <Topbar
        title="Workshop"
        subtitle={`${working.length} on bench · ${waiting.length} up next · ${done.length} done today`}
      />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="workshop"
          collapsedLabel="The bench, in three lanes"
          collapsedHint={`${asap} ASAP · ${unassigned} unassigned · ${formatCurrency(wipCents)} WIP`}
        >
          <PageHeader
            eyebrow="Service"
            title="The bench, in three lanes"
            description="Drag tickets between lanes — every ticket has a priority, a mechanic, and parts queued for receiving."
            actions={
              <>
                <Button variant="secondary" size="sm">
                  <ScanBarcode className="size-3.5" /> Drop-off scan
                </Button>
                <Button variant="primary" size="sm">
                  <Plus className="size-3.5" /> New ticket
                </Button>
              </>
            }
          />

          {/* Stat strip */}
          <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatTile tone="danger" icon={<Sparkles className="size-4" />} label="ASAP" value={String(asap)} hint="needs attention now" />
            <StatTile tone="warning" icon={<Users className="size-4" />} label="Unassigned" value={String(unassigned)} hint="no mechanic owner" />
            <StatTile tone="lavender" icon={<Hammer className="size-4" />} label="WIP value" value={formatCurrency(wipCents)} hint="parts + labor on bench" />
            <StatTile tone="success" icon={<CheckCircle2 className="size-4" />} label="Done today" value={String(done.length)} hint="ready or picked up" />
          </div>

          {/* Mechanic strip */}
          <Card className="mb-6">
            <CardContent className="flex items-center gap-4 overflow-x-auto p-4">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400 shrink-0">
                On shift
              </div>
              {mechanics.map((m) => {
                const load = workshopTickets.filter(
                  (t) => t.mechanicId === m.id && t.status !== "done"
                ).length;
                return (
                  <div
                    key={m.id}
                    className="flex shrink-0 items-center gap-2 rounded-full border border-[var(--color-border)] bg-[color:var(--color-card-strong)] px-3 py-1.5"
                  >
                    <Avatar className="size-6 bg-lavender-200 text-lavender-800">
                      <AvatarFallback className="text-[10px]">
                        {m.initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-ink-800">
                      {m.name.split(" ")[0]}
                    </span>
                    <span className="rounded-full bg-lavender-50 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-lavender-700">
                      {load} on bench
                    </span>
                  </div>
                );
              })}
              <Separator orientation="vertical" className="h-6 mx-1" />
              <Button variant="ghost" size="sm">
                <Plus className="size-3.5" /> Add mechanic
              </Button>
            </CardContent>
          </Card>
        </CollapsibleOverview>

        <WorkshopBoard initialTickets={workshopTickets} mechanics={mechanics} />
      </main>
    </>
  );
}

function StatTile({
  tone,
  icon,
  label,
  value,
  hint,
}: {
  tone: "danger" | "warning" | "lavender" | "success";
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  const tones = {
    danger: "from-danger-500/30 via-danger-500/10 to-danger-500/[0.04] border-danger-500/45",
    warning: "from-warning-500/30 via-warning-500/10 to-warning-500/[0.04] border-warning-500/45",
    lavender: "from-lavender-500/22 via-lavender-500/8 to-lavender-500/[0.04] border-lavender-300/40",
    success: "from-success-500/25 via-success-500/8 to-success-500/[0.04] border-success-500/40",
  };
  const iconCls = {
    danger: "text-danger-500",
    warning: "text-warning-700",
    lavender: "text-lavender-600",
    success: "text-success-700",
  }[tone];
  return (
    <div className={cn("rounded-[var(--radius-lg)] border bg-[color:var(--color-card)] bg-gradient-to-br p-4", tones[tone])}>
      <div className={cn("inline-flex size-7 items-center justify-center rounded-md bg-[color:var(--color-card-strong)] shadow-sm", iconCls)}>
        {icon}
      </div>
      <div className="mt-3 font-display text-[1.6rem] leading-none text-ink-900">
        {value}
      </div>
      <div className="mt-0.5 text-sm font-medium text-ink-700">{label}</div>
      <div className="text-xs text-ink-400">{hint}</div>
    </div>
  );
}

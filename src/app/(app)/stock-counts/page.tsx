import * as React from "react";
import { ClipboardCheck, Play, Plus, ScanBarcode } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const counts = [
  { id: "c1", name: "Drivetrain — Workshop", scope: "142 SKUs", outlet: "WS", started: "Today, 09:14", progress: 36, status: "in-progress" as const },
  { id: "c2", name: "Tires & Tubes — MAIN", scope: "84 SKUs", outlet: "MAIN", started: "Yesterday, 16:02", progress: 100, status: "complete" as const },
  { id: "c3", name: "Apparel — Kanab", scope: "112 SKUs", outlet: "KAN", started: "Apr 28", progress: 0, status: "scheduled" as const },
];

export default function StockCountsPage() {
  return (
    <>
      <Topbar title="Stock Counts" subtitle="Cycle counts across outlets" />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="stock-counts"
          collapsedLabel="Counts you can trust"
          collapsedHint={`${counts.length} counts · 1 in progress · 1 scheduled`}
        >
          <PageHeader
            eyebrow="Accuracy"
            title="Counts you can trust"
            description="Schedule recurring cycle counts by category, outlet, or bin. Variances queue up as adjustments — synced back to Lightspeed once write-back is on."
            actions={
              <>
                <Button variant="secondary" size="sm">
                  <ScanBarcode className="size-3.5" /> Pair scanner
                </Button>
                <Button variant="primary" size="sm">
                  <Plus className="size-3.5" /> New count
                </Button>
              </>
            }
          />
        </CollapsibleOverview>

        <div className="space-y-3">
          {counts.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-100 to-periwinkle-200 text-lavender-700">
                  <ClipboardCheck className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-ink-800">{c.name}</h3>
                    <Badge
                      variant={
                        c.status === "complete"
                          ? "success"
                          : c.status === "in-progress"
                          ? "lavender"
                          : "outline"
                      }
                      className="capitalize"
                    >
                      {c.status.replace("-", " ")}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-ink-400">
                    {c.scope} · {c.outlet} · started {c.started}
                  </div>
                </div>
                <div className="w-full md:w-56">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-ink-400">Progress</span>
                    <span className="font-medium tabular-nums text-ink-700">{c.progress}%</span>
                  </div>
                  <Progress value={c.progress} tone={c.progress === 100 ? "success" : "lavender"} />
                </div>
                <Button variant={c.status === "scheduled" ? "primary" : "secondary"} size="sm">
                  <Play className="size-3.5" /> {c.status === "complete" ? "Review" : c.status === "in-progress" ? "Resume" : "Start"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </>
  );
}

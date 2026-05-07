import * as React from "react";
import { ArrowLeftRight, ArrowRight, Plus } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ComingSoon } from "@/components/shell/coming-soon";

const transfers = [
  {
    id: "tr_001",
    number: "TR-3041",
    from: "MAIN",
    to: "KAN",
    status: "in-transit" as const,
    lines: 14,
    sent: "May 5",
  },
  {
    id: "tr_002",
    number: "TR-3042",
    from: "WS",
    to: "MAIN",
    status: "received" as const,
    lines: 6,
    sent: "May 4",
  },
  {
    id: "tr_003",
    number: "TR-3043",
    from: "MAIN",
    to: "KAN",
    status: "draft" as const,
    lines: 22,
    sent: "—",
  },
];

export default function TransfersPage() {
  return (
    <>
      <Topbar title="Transfers" subtitle="Stock orders between outlets" />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="transfers"
          collapsedLabel="Move stock without losing the trail"
          collapsedHint={`${transfers.length} transfers · 1 in transit · 1 received`}
        >
          <PageHeader
            eyebrow="Stock orders"
            title="Move stock without losing the trail"
            description="Generate transfers from low-stock signals at one outlet against surplus at another. Mirrors Lightspeed stock orders, plus Kolob's velocity-aware suggestions."
            actions={
              <Button variant="primary" size="sm">
                <Plus className="size-3.5" /> New transfer
              </Button>
            }
          />
        </CollapsibleOverview>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {transfers.map((t) => (
            <Card key={t.id} className="p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-lavender-700">{t.number}</span>
                <Badge
                  variant={
                    t.status === "received"
                      ? "success"
                      : t.status === "in-transit"
                      ? "lavender"
                      : "outline"
                  }
                  className="capitalize"
                >
                  {t.status.replace("-", " ")}
                </Badge>
              </div>
              <div className="mt-4 flex items-center justify-center gap-3 text-ink-700">
                <Pill label={t.from} />
                <ArrowRight className="size-4 text-lavender-500" />
                <Pill label={t.to} />
              </div>
              <div className="mt-4 flex items-center justify-between text-[11px] text-ink-500">
                <span>{t.lines} lines</span>
                <span>Sent {t.sent}</span>
              </div>
              <Progress
                className="mt-3"
                value={t.status === "received" ? 100 : t.status === "in-transit" ? 60 : 0}
                tone={t.status === "received" ? "success" : "lavender"}
              />
            </Card>
          ))}
        </div>

        <ComingSoon
          phase="Phase 1.5"
          title="Velocity-aware transfer suggestions"
          description="Kolob will draft transfers automatically when one outlet's days-of-cover dips below your floor while another has surplus."
          bullets={[
            "Daily scan across outlets, weighted by velocity and lead time",
            "One-tap approve sends a stock order to the source outlet",
            "Auto-mirrors as stock orders in Lightspeed once write-back is live",
            "Per-category and per-bin-type rules supported",
          ]}
        />
      </main>
    </>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-lavender-200 bg-lavender-50 px-3 py-1 text-xs font-medium text-lavender-800">
      <ArrowLeftRight className="size-3" /> {label}
    </span>
  );
}

import * as React from "react";
import {
  AlertTriangle,
  BarChart3,
  CalendarRange,
  Download,
  PieChart,
  TrendingUp,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const reports = [
  { id: "r1", title: "Open POs by vendor", icon: BarChart3, desc: "Filter by status, outlet, and date range.", tag: "Live" },
  { id: "r2", title: "Margin by category", icon: PieChart, desc: "Retail vs supply price across the catalog.", tag: "Live" },
  { id: "r3", title: "Sell-through (7 / 30 / 90 d)", icon: TrendingUp, desc: "Velocity vs on-hand at every outlet.", tag: "Live" },
  { id: "r4", title: "Dead stock — 90+ days", icon: AlertTriangle, desc: "SKUs with zero movement, sorted by tied-up cash.", tag: "Live" },
  { id: "r5", title: "Vendor reliability", icon: BarChart3, desc: "On-time fill rate, partial rate, lead-time variance.", tag: "Phase 2" },
  { id: "r6", title: "Receiving variance", icon: AlertTriangle, desc: "Over/short and damage trends by carrier and vendor.", tag: "Phase 2" },
];

export default function ReportsPage() {
  return (
    <>
      <Topbar title="Reports" subtitle="Insights across purchasing & inventory" />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="reports"
          collapsedLabel="The numbers behind your week"
          collapsedHint={`${reports.length} reports · 4 live · 2 in Phase 2`}
        >
          <PageHeader
            eyebrow="Insights"
            title="The numbers behind your week"
            description="Reports run on top of Lightspeed sales (read) and Kolob's PO + receive history. Schedule any of these to land in your inbox."
            actions={
              <>
                <Button variant="secondary" size="sm">
                  <CalendarRange className="size-3.5" /> Last 30 days
                </Button>
                <Button variant="primary" size="sm">
                  <Download className="size-3.5" /> Export
                </Button>
              </>
            }
          />
        </CollapsibleOverview>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {reports.map((r) => {
            const Icon = r.icon;
            return (
              <Card key={r.id} className="group cursor-pointer p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-16px_rgba(30,27,75,0.18)]">
                <CardHeader className="p-0">
                  <div className="flex items-start justify-between">
                    <div className="grid size-10 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-100 to-periwinkle-200 text-lavender-700">
                      <Icon className="size-5" />
                    </div>
                    <Badge variant={r.tag === "Live" ? "success" : "lavender"}>{r.tag}</Badge>
                  </div>
                  <CardTitle className="mt-3 text-base">{r.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <p className="mt-1 text-sm text-ink-500">{r.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </>
  );
}

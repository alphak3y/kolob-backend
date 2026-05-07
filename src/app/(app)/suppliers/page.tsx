import * as React from "react";
import Link from "next/link";
import { ArrowRight, Mail, Phone, Plus, Truck } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { purchaseOrders, vendors } from "@/lib/fixtures/data";
import { formatCurrency } from "@/lib/format";

export default function SuppliersPage() {
  return (
    <>
      <Topbar title="Suppliers" subtitle={`${vendors.length} vendors · 6 with active POs`} />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="suppliers"
          collapsedLabel="Your supplier orbit"
          collapsedHint={`${vendors.length} vendors · 6 with active POs`}
        >
          <PageHeader
            eyebrow="Network"
            title="Your supplier orbit"
            description="Lead times, fill rates, supply pricing, and rep contacts — pulled from Lightspeed and enriched with Kolob's PO history."
            actions={
              <Button variant="primary" size="sm">
                <Plus className="size-3.5" /> New supplier
              </Button>
            }
          />
        </CollapsibleOverview>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vendors.map((v, i) => {
            const open = purchaseOrders.filter((p) => p.vendorId === v.id && !["closed", "received"].includes(p.status));
            const totalSpend = purchaseOrders
              .filter((p) => p.vendorId === v.id)
              .reduce((s, p) => s + p.totalCents, 0);
            const reliability = 78 + ((v.id.length * 13) % 22);
            return (
              <Card key={v.id} className="p-5">
                <div className="flex items-start gap-3">
                  <div className="grid size-12 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-200 to-periwinkle-300 text-sm font-semibold text-lavender-800">
                    {v.shortCode.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-medium text-ink-800">{v.name}</h3>
                      {i % 3 === 0 && (
                        <Badge variant="lavender" className="text-[10px]">
                          Lightspeed
                        </Badge>
                      )}
                    </div>
                    <div className="text-[11px] text-ink-400">
                      {v.shortCode} · {v.rep}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <Stat label="Lead" value={`${v.leadTimeDays}d`} />
                  <Stat label="Open" value={String(open.length)} />
                  <Stat label="YTD" value={formatCurrency(totalSpend)} />
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-ink-400">On-time fill rate</span>
                    <span className="font-medium tabular-nums text-ink-700">{reliability}%</span>
                  </div>
                  <Progress value={reliability} tone={reliability >= 90 ? "success" : reliability >= 80 ? "lavender" : "warning"} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-[11px] text-ink-500">
                  <span className="inline-flex items-center gap-1.5 truncate"><Mail className="size-3" />{v.email}</span>
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/purchase-orders">
                      Open <ArrowRight className="size-3" />
                    </Link>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </main>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-ink-100/40 px-2 py-2">
      <div className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-400">{label}</div>
      <div className="mt-0.5 text-sm font-semibold tabular-nums text-ink-800">{value}</div>
    </div>
  );
}

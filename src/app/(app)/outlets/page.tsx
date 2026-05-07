import * as React from "react";
import { Building2, MapPin, Plus } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { catalog, locations, purchaseOrders } from "@/lib/fixtures/data";
import { formatCurrency } from "@/lib/format";

export default function OutletsPage() {
  return (
    <>
      <Topbar title="Outlets" subtitle="Lightspeed shops mapped to Kolob locations" />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="outlets"
          collapsedLabel="Where your shop lives"
          collapsedHint={`${locations.length} outlets`}
        >
          <PageHeader
            eyebrow="Network"
            title="Where your shop lives"
            description="Each Lightspeed outlet maps to a Kolob location with its own bins, on-hand counts, and PO routing."
            actions={
              <Button variant="primary" size="sm">
                <Plus className="size-3.5" /> Add outlet
              </Button>
            }
          />
        </CollapsibleOverview>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {locations.map((l, i) => {
            const inv = catalog.reduce((s, p) => s + p.unitCostCents * p.onHand, 0) / locations.length;
            const open = purchaseOrders.filter((p) => p.locationId === l.id).length;
            return (
              <Card key={l.id} className="p-5">
                <div className="flex items-start gap-3">
                  <div className="grid size-12 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-periwinkle-200 to-lavender-200 text-lavender-700">
                    <Building2 className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-medium text-ink-800">{l.name}</h3>
                      {i === 0 && <Badge variant="lavender">Headquarters</Badge>}
                    </div>
                    <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-400">
                      <MapPin className="size-3" /> {l.city}, {l.state}
                    </div>
                    <Badge variant="outline" className="mt-2 font-mono">{l.shortCode}</Badge>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 divide-x divide-[var(--color-border)] text-center">
                  <Mini label="Inventory" value={formatCurrency(inv)} />
                  <Mini label="Open POs" value={String(open)} />
                  <Mini label="Bins" value={String(48 + i * 7)} />
                </div>
              </Card>
            );
          })}
        </div>
      </main>
    </>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-2">
      <div className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-400">{label}</div>
      <div className="mt-0.5 text-sm font-semibold tabular-nums text-ink-800">{value}</div>
    </div>
  );
}

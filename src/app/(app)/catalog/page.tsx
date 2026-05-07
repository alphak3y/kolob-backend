import * as React from "react";
import {
  Boxes,
  Filter,
  Grid3X3,
  LayoutList,
  Plus,
  Search,
  TrendingDown,
  TrendingUp,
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
import { catalog, vendors } from "@/lib/fixtures/data";
import { formatCurrency, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function CatalogPage() {
  const totalProducts = catalog.length;
  const lowStock = catalog.filter((p) => p.onHand <= p.reorderPoint);
  const synced = catalog.filter((p) => p.externalSource === "lightspeed");
  const skuCount = catalog.reduce((s, p) => s + 1, 0);

  return (
    <>
      <Topbar
        title="Catalog"
        subtitle={`${formatNumber(totalProducts)} products · ${formatNumber(synced.length)} synced with Lightspeed`}
      />
      <main className="flex-1 px-8 py-8">
        <PageHeader
          eyebrow="Inventory"
          title="Your shop, sorted"
          description="Bikes, parts, accessories, and apparel. Variants, supply pricing, vendor links, and sync status — together."
          actions={
            <>
              <Button variant="secondary" size="sm">
                <Filter className="size-3.5" /> Saved view
              </Button>
              <Button variant="primary" size="sm">
                <Plus className="size-3.5" /> Add product
              </Button>
            </>
          }
        />

        {/* KPI strip */}
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <KpiTile label="Total SKUs" value={formatNumber(skuCount)} hint="across 6 categories" />
          <KpiTile label="Below reorder point" value={String(lowStock.length)} hint="needs attention" tone="warning" />
          <KpiTile label="Lightspeed-linked" value={`${synced.length} / ${totalProducts}`} hint="auto-synced 15m" tone="lavender" />
          <KpiTile label="Inventory value" value={formatCurrency(catalog.reduce((s, p) => s + p.unitCostCents * p.onHand, 0))} hint="at supply cost" />
        </div>

        {/* Toolbar */}
        <Card className="mb-4 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="bikes">Bikes</TabsTrigger>
                <TabsTrigger value="drivetrain">Drivetrain</TabsTrigger>
                <TabsTrigger value="tires">Tires</TabsTrigger>
                <TabsTrigger value="apparel">Apparel</TabsTrigger>
                <TabsTrigger value="workshop">Workshop</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-ink-300" />
                <Input className="w-64 pl-9" placeholder="Search by SKU, name, brand…" />
              </div>
              <div className="flex items-center rounded-[var(--radius-md)] border border-[var(--color-border)] p-0.5">
                <button className="grid size-7 place-items-center rounded text-ink-400 hover:text-ink-700">
                  <Grid3X3 className="size-3.5" />
                </button>
                <button className="grid size-7 place-items-center rounded bg-lavender-100 text-lavender-700">
                  <LayoutList className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-72">Product</TableHead>
                  <TableHead>Brand / Type</TableHead>
                  <TableHead className="text-right">On hand</TableHead>
                  <TableHead className="text-right">Reserved</TableHead>
                  <TableHead className="text-right">Available</TableHead>
                  <TableHead className="text-right">Supply</TableHead>
                  <TableHead className="text-right">Retail</TableHead>
                  <TableHead className="text-right">Margin</TableHead>
                  <TableHead className="w-24">7-day</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {catalog.map((p) => {
                  const available = p.onHand - p.reserved;
                  const low = p.onHand <= p.reorderPoint;
                  const margin = p.retailCents
                    ? Math.round(((p.retailCents - p.unitCostCents) / p.retailCents) * 100)
                    : 0;
                  const vendorList = p.vendorIds
                    .map((id) => vendors.find((v) => v.id === id)?.shortCode)
                    .filter(Boolean) as string[];
                  return (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div
                            className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] text-white font-display text-sm"
                            style={{
                              background: `linear-gradient(135deg, ${p.imagePalette[0]} 0%, ${p.imagePalette[1]} 100%)`,
                            }}
                            aria-hidden
                          >
                            <Boxes className="size-4 opacity-90" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <div className="truncate text-sm font-medium text-ink-800">
                                {p.name}
                              </div>
                              {p.externalSource === "lightspeed" && (
                                <span className="size-1.5 shrink-0 rounded-full bg-lavender-500" title="Lightspeed-linked" />
                              )}
                            </div>
                            <div className="truncate text-[11px] text-ink-400">
                              <span className="font-mono">{p.sku}</span>
                              {p.variant && <> · {p.variant}</>}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-ink-700">{p.brand}</div>
                        <div className="text-[11px] text-ink-400">{p.category}</div>
                        {vendorList.length > 0 && (
                          <div className="mt-0.5 flex flex-wrap gap-1">
                            {vendorList.map((v) => (
                              <Badge key={v} variant="outline" className="font-mono text-[10px] py-0">
                                {v}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={cn(
                            "tabular-nums font-medium",
                            low ? "text-warning-700" : "text-ink-800"
                          )}
                        >
                          {p.onHand}
                        </span>
                        {low && (
                          <div className="text-[10px] text-warning-700">
                            ≤ reorder ({p.reorderPoint})
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-ink-500">
                        {p.reserved || "—"}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-ink-700">
                        {available}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-ink-600">
                        {formatCurrency(p.unitCostCents)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-ink-800">
                        {formatCurrency(p.retailCents)}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="tabular-nums text-ink-700">{margin}%</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs">
                          {p.trend > 0.05 ? (
                            <TrendingUp className="size-3 text-success-500" />
                          ) : p.trend < -0.05 ? (
                            <TrendingDown className="size-3 text-danger-500" />
                          ) : (
                            <span className="size-3 inline-block rounded-full border border-ink-200" />
                          )}
                          <span
                            className={cn(
                              "tabular-nums",
                              p.trend > 0.05
                                ? "text-success-700"
                                : p.trend < -0.05
                                ? "text-danger-700"
                                : "text-ink-500"
                            )}
                          >
                            {(p.trend * 100).toFixed(0)}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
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
  tone?: "neutral" | "warning" | "lavender";
}) {
  const accent =
    tone === "warning"
      ? "from-warning-500/15 to-transparent border-warning-500/20"
      : tone === "lavender"
      ? "from-lavender-100/60 to-transparent border-lavender-200"
      : "from-ink-100/40 to-transparent border-[var(--color-border)]";
  return (
    <div className={cn("rounded-[var(--radius-lg)] border bg-gradient-to-br p-4", accent)}>
      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
        {label}
      </div>
      <div className="mt-1 font-display text-[1.6rem] leading-none text-ink-900">
        {value}
      </div>
      <div className="mt-1 text-xs text-ink-500">{hint}</div>
    </div>
  );
}

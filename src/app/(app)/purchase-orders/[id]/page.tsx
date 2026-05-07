import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  History,
  MapPin,
  MessageSquare,
  Printer,
  Send,
  Truck,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { POStatusBadge } from "@/components/status/po-status-badge";
import { locations, purchaseOrders, vendors } from "@/lib/fixtures/data";
import { formatCurrency, formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

export default async function PurchaseOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const po = purchaseOrders.find((p) => p.id === id);
  if (!po) notFound();

  const vendor = vendors.find((v) => v.id === po.vendorId)!;
  const location = locations.find((l) => l.id === po.locationId)!;
  const expectedQty = po.lines.reduce((s, l) => s + l.expectedQty, 0);
  const receivedQty = po.lines.reduce((s, l) => s + l.receivedQty, 0);
  const fillPct = expectedQty ? Math.round((receivedQty / expectedQty) * 100) : 0;
  const subtotal = po.lines.reduce(
    (s, l) => s + l.expectedQty * l.unitCostCents,
    0
  );
  const freight = 12_50_00;
  const tax = Math.round((subtotal + freight) * 0.0725);
  const total = subtotal + freight + tax;

  return (
    <>
      <Topbar
        title={po.number}
        subtitle={`${vendor.name} · ${location.name}`}
      />
      <main className="flex-1 px-8 py-8">
        <div className="mb-4">
          <Button asChild variant="ghost" size="sm">
            <Link href="/purchase-orders">
              <ArrowLeft className="size-3.5" /> All POs
            </Link>
          </Button>
        </div>

        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2">
              <POStatusBadge status={po.status} />
              {po.priority !== "standard" && (
                <Badge variant={po.priority === "rush" ? "danger" : "warning"} className="capitalize">
                  {po.priority}
                </Badge>
              )}
              <Badge variant="outline">Standard PO</Badge>
              {po.lines.some((l) => l.sku.startsWith("SHIM") || l.sku.startsWith("CONTI")) && (
                <Badge variant="lavender">
                  <ExternalLink className="size-2.5" /> Lightspeed-linked
                </Badge>
              )}
            </div>
            <h1 className="font-display text-[2.4rem] leading-tight tracking-tight text-ink-900">
              {po.number}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              {vendor.name} · issued {formatDate(po.issuedAt)} · expected {formatDate(po.expectedAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm">
              <Printer className="size-3.5" /> Print
            </Button>
            <Button variant="ghost" size="sm">
              <Download className="size-3.5" /> PDF
            </Button>
            <Button variant="ghost" size="sm">
              <Copy className="size-3.5" /> Duplicate
            </Button>
            <Button variant="secondary" size="sm">
              <Send className="size-3.5" /> Email vendor
            </Button>
            <Button variant="primary" size="sm">
              <Truck className="size-3.5" /> Receive
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left main column */}
          <div className="col-span-12 xl:col-span-8 space-y-6">
            {/* Progress */}
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
                      Receiving progress
                    </div>
                    <div className="mt-1 font-display text-2xl text-ink-900">
                      {receivedQty} of {expectedQty} units
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-3xl tabular-nums text-lavender-700">
                      {fillPct}%
                    </div>
                    <div className="text-[11px] text-ink-400">filled</div>
                  </div>
                </div>
                <Progress className="mt-4 h-2" value={fillPct} tone={fillPct === 100 ? "success" : "lavender"} />
                <div className="mt-3 grid grid-cols-3 divide-x divide-[var(--color-border)] text-center text-xs text-ink-500">
                  <div>
                    <div className="font-display text-base text-ink-800">{po.lines.length}</div>
                    Line{po.lines.length === 1 ? "" : "s"}
                  </div>
                  <div>
                    <div className="font-display text-base text-ink-800">
                      {po.lines.filter((l) => l.receivedQty >= l.expectedQty).length}
                    </div>
                    Complete
                  </div>
                  <div>
                    <div className="font-display text-base text-ink-800">
                      {po.lines.filter((l) => l.receivedQty < l.expectedQty).length}
                    </div>
                    Outstanding
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lines */}
            <Card className="overflow-hidden">
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Line items</CardTitle>
                <span className="text-xs text-ink-400">{po.lines.length} of {po.lines.length}</span>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU / Product</TableHead>
                    <TableHead className="text-right">Expected</TableHead>
                    <TableHead className="text-right">Received</TableHead>
                    <TableHead className="text-right">Supply price</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="w-32">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {po.lines.map((l) => {
                    const complete = l.receivedQty >= l.expectedQty;
                    const partial = l.receivedQty > 0 && !complete;
                    return (
                      <TableRow key={l.id}>
                        <TableCell>
                          <div className="leading-tight">
                            <div className="font-medium text-ink-800">{l.productName}</div>
                            <div className="mt-0.5 text-[11px] text-ink-400">
                              <span className="font-mono">{l.sku}</span> · {l.brand}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-ink-700">
                          {l.expectedQty}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          <span
                            className={cn(
                              complete
                                ? "text-success-700"
                                : partial
                                ? "text-warning-700"
                                : "text-ink-400"
                            )}
                          >
                            {l.receivedQty}
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-ink-600">
                          {formatCurrency(l.unitCostCents)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums font-medium text-ink-800">
                          {formatCurrency(l.unitCostCents * l.expectedQty)}
                        </TableCell>
                        <TableCell>
                          {complete ? (
                            <Badge variant="success">
                              <CheckCircle2 className="size-2.5" /> Filled
                            </Badge>
                          ) : partial ? (
                            <Badge variant="warning">Partial</Badge>
                          ) : (
                            <Badge variant="outline">Awaiting</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <div className="flex flex-col items-end gap-1 px-6 py-4 text-sm">
                <Row label="Subtotal" value={formatCurrency(subtotal)} />
                <Row label="Freight" value={formatCurrency(freight)} />
                <Row label="Tax (7.25%)" value={formatCurrency(tax)} />
                <Separator className="my-2 w-56" />
                <Row label="Total" value={formatCurrency(total)} bold />
              </div>
            </Card>

            {po.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 text-sm text-ink-600">{po.notes}</CardContent>
              </Card>
            )}
          </div>

          {/* Right rail */}
          <div className="col-span-12 xl:col-span-4 space-y-6">
            <Card>
              <CardContent className="p-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
                  Vendor
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-200 to-periwinkle-300 text-sm font-semibold text-lavender-800">
                    {vendor.shortCode.slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-medium text-ink-800">{vendor.name}</div>
                    <div className="text-xs text-ink-400">
                      {vendor.rep} · {vendor.email}
                    </div>
                  </div>
                </div>
                <Separator className="my-4" />
                <DLRow icon={<MapPin className="size-3.5" />} label="Outlet" value={`${location.name} (${location.shortCode})`} />
                <DLRow icon={<CalendarClock className="size-3.5" />} label="Issued" value={formatDate(po.issuedAt, { weekday: "short" })} />
                <DLRow icon={<Truck className="size-3.5" />} label="Expected" value={formatDate(po.expectedAt, { weekday: "short" })} />
                <DLRow icon={<MessageSquare className="size-3.5" />} label="Buyer" value={po.buyer.name} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activity</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ol className="relative space-y-4 border-l border-[var(--color-border)] pl-4">
                  <Event time="08:14" date="May 7" title="2 lines received" sub="Jules logged 24 chains, 8 cassettes — MAIN bin A-3" tone="success" />
                  <Event time="07:02" date="May 7" title="Carrier delivered 3 of 4 boxes" sub="QBP via FedEx Ground · tracking 7321…29" tone="lavender" />
                  <Event time="14:04" date="Apr 29" title="Sent to vendor" sub="Emailed dana@qbp.com · auto-acknowledged" />
                  <Event time="13:22" date="Apr 29" title="Approved by Mara" sub="Within reorder budget · supply terms locked" />
                  <Event time="11:18" date="Apr 29" title="Drafted from velocity suggestions" sub="Kolob suggested 3 of 4 lines from 14d sales" />
                </ol>
                <Button variant="ghost" size="sm" className="mt-3 w-full">
                  <History className="size-3.5" /> View full history
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex w-56 items-center justify-between">
      <span className={cn(bold ? "text-ink-900 font-medium" : "text-ink-500")}>{label}</span>
      <span className={cn("tabular-nums", bold ? "text-ink-900 font-semibold" : "text-ink-700")}>
        {value}
      </span>
    </div>
  );
}

function DLRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="grid grid-cols-[18px_1fr_auto] items-center gap-2 py-1.5 text-sm">
      <span className="text-ink-300">{icon}</span>
      <span className="text-ink-400">{label}</span>
      <span className="text-right text-ink-800">{value}</span>
    </div>
  );
}

function Event({
  time,
  date,
  title,
  sub,
  tone = "neutral",
}: {
  time: string;
  date: string;
  title: string;
  sub: string;
  tone?: "success" | "lavender" | "neutral";
}) {
  const dot =
    tone === "success"
      ? "bg-success-500 ring-success-500/20"
      : tone === "lavender"
      ? "bg-lavender-500 ring-lavender-500/20"
      : "bg-ink-300 ring-ink-300/20";
  return (
    <li className="relative">
      <span className={cn("absolute -left-[21px] top-1.5 size-2.5 rounded-full ring-4", dot)} />
      <div className="text-[11px] text-ink-400">
        {date} · {time}
      </div>
      <div className="text-sm font-medium text-ink-800">{title}</div>
      <div className="text-xs text-ink-500">{sub}</div>
    </li>
  );
}

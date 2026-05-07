import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Copy,
  Download,
  ExternalLink,
  FileText,
  History,
  ImageIcon,
  Link2,
  MapPin,
  MessageSquare,
  Mail,
  Package,
  PackageCheck,
  Phone,
  Printer,
  Receipt,
  RefreshCcw,
  Send,
  ShieldCheck,
  Truck,
  TruckIcon,
  Boxes,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { POStatusBadge } from "@/components/status/po-status-badge";
import { POLineActions } from "@/components/po/po-line-actions";
import { locations, purchaseOrders, vendors } from "@/lib/fixtures/data";
import type { PODocument, POLinkedRecord, PurchaseOrder } from "@/lib/fixtures/types";
import { formatCurrency, formatDate, formatRelative } from "@/lib/format";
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
  const freight = po.freightCents ?? 12_50_00;
  const discount = po.discountCents ?? 0;
  const taxRate = po.terms?.taxRate ?? 0.0725;
  const tax = Math.round((subtotal + freight - discount) * taxRate);
  const total = subtotal + freight - discount + tax;
  const daysToExpected = Math.round(
    (new Date(po.expectedAt).getTime() - Date.now()) / 86_400_000
  );
  const backorderCount = po.lines.filter((l) => l.backorder).length;
  const linesComplete = po.lines.filter((l) => l.receivedQty >= l.expectedQty).length;

  return (
    <>
      <Topbar
        title={po.number}
        subtitle={`${vendor.name} · ${location.name}`}
      />
      <main className="flex-1 px-8 py-8">
        <div className="mb-4 flex items-center justify-between">
          <Button asChild variant="ghost" size="sm">
            <Link href="/purchase-orders">
              <ArrowLeft className="size-3.5" /> All POs
            </Link>
          </Button>
          <div className="flex items-center gap-2 text-xs text-ink-400">
            <span>Issued {formatDate(po.issuedAt)}</span>
            <span>·</span>
            <span>Updated {formatRelative("2026-05-07T08:18:00Z")}</span>
          </div>
        </div>

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <POStatusBadge status={po.status} />
              {po.priority !== "standard" && (
                <Badge variant={po.priority === "rush" ? "danger" : "warning"} className="capitalize">
                  {po.priority}
                </Badge>
              )}
              <Badge variant="outline" className="capitalize">
                {po.orderType ?? "Standard"} PO
              </Badge>
              {po.externalSource === "lightspeed" && (
                <Badge variant="lavender">
                  <ExternalLink className="size-2.5" /> Lightspeed-linked
                </Badge>
              )}
              {backorderCount > 0 && (
                <Badge variant="warning">
                  <AlertTriangle className="size-2.5" />
                  {backorderCount} backorder{backorderCount === 1 ? "" : "s"}
                </Badge>
              )}
            </div>
            <h1 className="font-display text-[2.5rem] leading-[1.05] tracking-tight text-ink-900">
              {po.number}
              <span className="ml-2 align-baseline text-ink-300">·</span>
              <span className="ml-2 align-baseline font-display italic text-lavender-700">
                {vendor.name}
              </span>
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="size-3.5 text-ink-300" /> Expected {formatDate(po.expectedAt)}{daysToExpected > 0 ? ` · in ${daysToExpected}d` : daysToExpected === 0 ? " · today" : ` · ${Math.abs(daysToExpected)}d ago`}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-ink-300" /> {location.shortCode} · {location.city}, {location.state}
              </span>
              {po.vendorReference && (
                <span className="inline-flex items-center gap-1.5">
                  <Link2 className="size-3.5 text-ink-300" /> Vendor ref {po.vendorReference}
                </span>
              )}
            </div>
          </div>

          {/* Action toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm">
              <Printer className="size-3.5" /> Print
            </Button>
            <Button variant="ghost" size="sm">
              <Download className="size-3.5" /> PDF
            </Button>
            <Button variant="secondary" size="sm">
              <Send className="size-3.5" /> Email vendor
            </Button>
            <Button variant="primary" size="sm">
              <PackageCheck className="size-3.5" /> Receive
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="More actions">
                  <ChevronDown className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>PO actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem><Copy /> Duplicate as draft</DropdownMenuItem>
                <DropdownMenuItem><RefreshCcw /> Re-sync with Lightspeed</DropdownMenuItem>
                <DropdownMenuItem><Receipt /> Apply credit memo…</DropdownMenuItem>
                <DropdownMenuItem><Truck /> Update tracking…</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem danger><AlertOctagon /> Cancel PO</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* KPI strip */}
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <KpiTile
            label="Filled"
            value={`${fillPct}%`}
            hint={`${linesComplete} of ${po.lines.length} lines complete`}
            tone={fillPct === 100 ? "success" : fillPct > 0 ? "lavender" : "neutral"}
          />
          <KpiTile
            label={daysToExpected >= 0 ? "Days to expected" : "Days overdue"}
            value={String(Math.abs(daysToExpected))}
            hint={formatDate(po.expectedAt, { weekday: "short" })}
            tone={daysToExpected < 0 ? "danger" : daysToExpected <= 2 ? "warning" : "neutral"}
          />
          <KpiTile
            label="PO total"
            value={formatCurrency(total)}
            hint={`${po.lines.length} lines · ${expectedQty} units`}
          />
          <KpiTile
            label="Tracking"
            value={po.tracking ? po.tracking.events[0]?.label ?? "In transit" : "—"}
            hint={po.tracking ? `${po.tracking.carrier} · ${po.tracking.trackingNumber.slice(-6)}` : "Not added"}
            tone={po.tracking ? "lavender" : "neutral"}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <TabsList className="h-10 p-1">
              <TabsTrigger value="overview" className="px-3 py-1.5 text-sm">Overview</TabsTrigger>
              <TabsTrigger value="lines" className="px-3 py-1.5 text-sm">
                Lines <span className="ml-1.5 rounded-full bg-ink-200/60 px-1.5 py-0.5 text-[10px] tabular-nums">{po.lines.length}</span>
              </TabsTrigger>
              <TabsTrigger value="receiving" className="px-3 py-1.5 text-sm">
                Receiving log
              </TabsTrigger>
              <TabsTrigger value="shipping" className="px-3 py-1.5 text-sm">Shipping</TabsTrigger>
              <TabsTrigger value="documents" className="px-3 py-1.5 text-sm">
                Documents <span className="ml-1.5 rounded-full bg-ink-200/60 px-1.5 py-0.5 text-[10px] tabular-nums">{po.documents?.length ?? 0}</span>
              </TabsTrigger>
              <TabsTrigger value="activity" className="px-3 py-1.5 text-sm">Activity</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2 text-xs text-ink-400">
              <ShieldCheck className="size-3.5 text-success-500" />
              Audit log enabled
            </div>
          </div>

          {/* Overview */}
          <TabsContent value="overview" className="mt-0">
            <div className="grid grid-cols-12 gap-6">
              {/* Main column */}
              <div className="col-span-12 xl:col-span-8 space-y-6">
                {/* Receiving progress */}
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between gap-6">
                      <div>
                        <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
                          Receiving progress
                        </div>
                        <div className="mt-1 font-display text-2xl text-ink-900">
                          {receivedQty} of {expectedQty} units
                        </div>
                        <div className="mt-0.5 text-xs text-ink-500">
                          Last receive 18 minutes ago by Jules · MAIN bin A-3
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
                    <div className="mt-3 grid grid-cols-4 divide-x divide-[var(--color-border)] text-center text-xs text-ink-500">
                      <Stat top={po.lines.length} label="Lines" />
                      <Stat top={linesComplete} label="Complete" />
                      <Stat top={po.lines.filter(l => l.receivedQty > 0 && l.receivedQty < l.expectedQty).length} label="Partial" />
                      <Stat top={po.lines.filter(l => l.receivedQty === 0).length} label="Awaiting" />
                    </div>
                  </CardContent>
                </Card>

                {/* Line items */}
                <Card className="overflow-hidden">
                  <CardHeader className="flex-row items-center justify-between">
                    <div>
                      <CardTitle>Line items</CardTitle>
                      <CardDescription>
                        Vendor SKU, supply price, MAP, and on-hand at receiving outlet.
                      </CardDescription>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Boxes className="size-3.5" /> Add line
                    </Button>
                  </CardHeader>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>SKU / Product</TableHead>
                        <TableHead className="text-right">Expected</TableHead>
                        <TableHead className="text-right">Received</TableHead>
                        <TableHead className="text-right">Supply</TableHead>
                        <TableHead className="text-right">Retail · MAP</TableHead>
                        <TableHead className="text-right">On-hand</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-12 text-right">{""}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {po.lines.map((l) => {
                        const complete = l.receivedQty >= l.expectedQty;
                        const partial = l.receivedQty > 0 && !complete;
                        return (
                          <TableRow key={l.id} className="align-top">
                            <TableCell>
                              <div className="flex gap-3">
                                <div
                                  className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] text-white"
                                  style={{
                                    background: l.imagePalette
                                      ? `linear-gradient(135deg, ${l.imagePalette[0]} 0%, ${l.imagePalette[1]} 100%)`
                                      : "linear-gradient(135deg, #C7D2FE, #5538A8)",
                                  }}
                                  aria-hidden
                                >
                                  <Boxes className="size-4 opacity-90" />
                                </div>
                                <div className="min-w-0 leading-tight">
                                  <div className="font-medium text-ink-800">
                                    {l.productName}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-ink-400">
                                    <span className="font-mono">{l.sku}</span>
                                    {l.variant && <> · {l.variant}</>}
                                  </div>
                                  {(l.vendorSku || l.tags?.length) && (
                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                      {l.vendorSku && (
                                        <span className="rounded border border-[var(--color-border)] bg-ink-50 px-1.5 py-0.5 font-mono text-[10px] text-ink-500">
                                          Vendor: {l.vendorSku}
                                        </span>
                                      )}
                                      {l.tags?.map((t) => (
                                        <Badge key={t} variant="outline" className="text-[10px] py-0">
                                          {t}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                  {l.note && (
                                    <div className="mt-1.5 inline-flex items-start gap-1 rounded bg-warning-50 px-2 py-1 text-[11px] text-warning-700">
                                      <AlertTriangle className="size-3 shrink-0 mt-0.5" />
                                      {l.note}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-right tabular-nums text-ink-700">
                              {l.expectedQty}
                              {l.moq && (
                                <div className="text-[10px] text-ink-400">MOQ {l.moq}</div>
                              )}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              <span
                                className={cn(
                                  "font-medium",
                                  complete
                                    ? "text-success-700"
                                    : partial
                                    ? "text-warning-700"
                                    : "text-ink-400"
                                )}
                              >
                                {l.receivedQty}
                              </span>
                              {l.backorder && (
                                <div className="text-[10px] text-warning-700">+backorder</div>
                              )}
                            </TableCell>
                            <TableCell className="text-right tabular-nums text-ink-600">
                              {formatCurrency(l.unitCostCents)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              <div className="text-ink-700">
                                {l.retailCents ? formatCurrency(l.retailCents) : "—"}
                              </div>
                              {l.mapCents && (
                                <div className="text-[10px] text-lavender-700">
                                  MAP {formatCurrency(l.mapCents)}
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="text-right tabular-nums text-ink-500">
                              {l.onHandAtOutlet ?? "—"}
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
                            <TableCell className="text-right">
                              <POLineActions sku={l.sku} />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                  <CostsBreakdown
                    subtotal={subtotal}
                    freight={freight}
                    discount={discount}
                    tax={tax}
                    taxRate={taxRate}
                    total={total}
                  />
                </Card>

                {/* Linked records */}
                {po.linked && po.linked.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Linked records</CardTitle>
                      <CardDescription>
                        Backorders, transfers, and customer holds attached to this PO.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <ul className="divide-y divide-[var(--color-border)]">
                        {po.linked.map((rec) => (
                          <LinkedRecordRow key={rec.id} record={rec} />
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Right rail */}
              <div className="col-span-12 xl:col-span-4 space-y-6">
                {/* Vendor card */}
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
                        Vendor
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        Lead {vendor.leadTimeDays}d
                      </Badge>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="grid size-11 place-items-center rounded-[var(--radius-md)] bg-gradient-to-br from-lavender-200 to-periwinkle-300 text-sm font-semibold text-lavender-800">
                        {vendor.shortCode.slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-medium text-ink-800">{vendor.name}</div>
                        <div className="text-xs text-ink-400">
                          {vendor.rep}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      <a className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[color:var(--color-card-strong)] px-2 py-1.5 text-ink-700 hover:bg-lavender-50/60" href={`mailto:${vendor.email}`}>
                        <Mail className="size-3" /> Email
                      </a>
                      <button className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[color:var(--color-card-strong)] px-2 py-1.5 text-ink-700 hover:bg-lavender-50/60">
                        <Phone className="size-3" /> Call rep
                      </button>
                    </div>
                    <Separator className="my-4" />
                    <DLRow icon={<MapPin className="size-3.5" />} label="Outlet" value={`${location.name} (${location.shortCode})`} />
                    <DLRow icon={<CalendarClock className="size-3.5" />} label="Issued" value={formatDate(po.issuedAt, { weekday: "short" })} />
                    <DLRow icon={<Truck className="size-3.5" />} label="Expected" value={formatDate(po.expectedAt, { weekday: "short" })} />
                    <DLRow icon={<MessageSquare className="size-3.5" />} label="Buyer" value={po.buyer.name} />
                  </CardContent>
                </Card>

                {/* Costs & terms */}
                <Card>
                  <CardHeader>
                    <CardTitle>Costs &amp; terms</CardTitle>
                    <CardDescription>
                      Negotiated with vendor — locks in for the order&apos;s lifetime.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0 text-sm">
                    <DLRow label="Payment terms" value={po.terms?.payment ?? "Net 30"} />
                    <DLRow label="Early-pay discount" value={po.terms?.earlyPayDiscount ?? "—"} />
                    <DLRow label="Freight" value={po.terms?.freight ?? "FOB Origin · prepaid"} />
                    <DLRow label="Tax rate" value={`${(taxRate * 100).toFixed(2)}% · ${po.terms?.taxInclusive ? "incl." : "excl."}`} />
                    <Separator className="my-3" />
                    <DLRow label="Subtotal" value={formatCurrency(subtotal)} />
                    {discount > 0 && (
                      <DLRow label="Discount" value={`− ${formatCurrency(discount)}`} />
                    )}
                    <DLRow label="Freight" value={formatCurrency(freight)} />
                    <DLRow label={`Tax (${(taxRate * 100).toFixed(2)}%)`} value={formatCurrency(tax)} />
                    <Separator className="my-3" />
                    <DLRow label="Total" value={formatCurrency(total)} bold />
                  </CardContent>
                </Card>

                {/* Shipping & tracking */}
                {po.tracking ? (
                  <Card>
                    <CardHeader className="flex-row items-center justify-between">
                      <CardTitle>Shipping</CardTitle>
                      <Badge variant="lavender">
                        <CircleDot className="size-2.5" /> In transit
                      </Badge>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-md bg-ink-100 text-ink-600">
                          <TruckIcon className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-ink-800">
                            {po.tracking.carrier}
                          </div>
                          <div className="text-[11px] text-ink-400">{po.tracking.service}</div>
                        </div>
                        <Button variant="ghost" size="sm" className="ml-auto">
                          Track <ArrowUpRight className="size-3" />
                        </Button>
                      </div>
                      <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-ink-50/60 p-3 font-mono text-[12px] text-ink-700">
                        {po.tracking.trackingNumber}
                      </div>
                      <div className="grid grid-cols-3 divide-x divide-[var(--color-border)] text-center">
                        <Mini label="Cartons" value={String(po.tracking.cartons ?? 1)} />
                        <Mini label="Weight" value={po.tracking.weightLbs ? `${po.tracking.weightLbs} lb` : "—"} />
                        <Mini label="ETA" value={po.tracking.eta ? formatDate(po.tracking.eta, { weekday: "short" }) : "—"} />
                      </div>
                      <div className="mt-2">
                        <div className="mb-2 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-400">
                          Latest events
                        </div>
                        <ol className="relative space-y-2.5 border-l border-[var(--color-border)] pl-3.5">
                          {po.tracking.events.slice(0, 3).map((e, i) => (
                            <li key={i} className="relative">
                              <span className={cn(
                                "absolute -left-[18px] top-1.5 size-2 rounded-full ring-4",
                                i === 0 ? "bg-lavender-500 ring-lavender-500/15" : "bg-ink-200 ring-ink-200/30"
                              )} />
                              <div className="text-[11px] text-ink-400">
                                {formatRelative(e.at)}{e.city && ` · ${e.city}`}
                              </div>
                              <div className="text-sm text-ink-800">{e.label}</div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>Shipping</CardTitle>
                      <CardDescription>No tracking added yet.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <Button variant="secondary" size="sm" className="w-full">
                        <Truck className="size-3.5" /> Add tracking
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Comments preview */}
                {po.comments && po.comments.length > 0 && (
                  <Card>
                    <CardHeader className="flex-row items-center justify-between">
                      <CardTitle>Comments</CardTitle>
                      <Badge variant="outline">{po.comments.length}</Badge>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      {po.comments.slice(-2).map((c) => (
                        <CommentBlock key={c.id} comment={c} />
                      ))}
                      <Button variant="ghost" size="sm" className="w-full justify-center">
                        View all comments
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Notes */}
                {po.notes && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Notes</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-sm text-ink-600">{po.notes}</CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Lines tab */}
          <TabsContent value="lines" className="mt-0">
            <Card className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU / Product</TableHead>
                    <TableHead className="text-right">Expected</TableHead>
                    <TableHead className="text-right">Received</TableHead>
                    <TableHead className="text-right">Supply</TableHead>
                    <TableHead className="text-right">Retail</TableHead>
                    <TableHead className="text-right">MAP</TableHead>
                    <TableHead className="text-right">On-hand</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12 text-right">{""}</TableHead>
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
                            <div className="text-[11px] text-ink-400">
                              <span className="font-mono">{l.sku}</span>
                              {l.variant && <> · {l.variant}</>}
                              {l.vendorSku && <> · vendor {l.vendorSku}</>}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{l.expectedQty}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          <span className={cn(complete ? "text-success-700" : partial ? "text-warning-700" : "text-ink-400")}>
                            {l.receivedQty}
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{formatCurrency(l.unitCostCents)}</TableCell>
                        <TableCell className="text-right tabular-nums">{l.retailCents ? formatCurrency(l.retailCents) : "—"}</TableCell>
                        <TableCell className="text-right tabular-nums text-lavender-700">{l.mapCents ? formatCurrency(l.mapCents) : "—"}</TableCell>
                        <TableCell className="text-right tabular-nums text-ink-500">{l.onHandAtOutlet ?? "—"}</TableCell>
                        <TableCell className="text-right tabular-nums font-medium">{formatCurrency(l.unitCostCents * l.expectedQty)}</TableCell>
                        <TableCell>
                          {complete ? <Badge variant="success">Filled</Badge> : partial ? <Badge variant="warning">Partial</Badge> : <Badge variant="outline">Awaiting</Badge>}
                        </TableCell>
                        <TableCell className="text-right"><POLineActions sku={l.sku} /></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <CostsBreakdown
                subtotal={subtotal}
                freight={freight}
                discount={discount}
                tax={tax}
                taxRate={taxRate}
                total={total}
              />
            </Card>
          </TabsContent>

          {/* Receiving log tab */}
          <TabsContent value="receiving" className="mt-0">
            <ReceivingTab po={po} fillPct={fillPct} />
          </TabsContent>

          {/* Shipping tab */}
          <TabsContent value="shipping" className="mt-0">
            <ShippingTab po={po} />
          </TabsContent>

          {/* Documents tab */}
          <TabsContent value="documents" className="mt-0">
            <DocumentsTab documents={po.documents ?? []} />
          </TabsContent>

          {/* Activity tab */}
          <TabsContent value="activity" className="mt-0">
            <ActivityTab po={po} />
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}

/* ─── Sub-components ───────────────────────────────────────────────── */

function KpiTile({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "neutral" | "lavender" | "success" | "warning" | "danger";
}) {
  const map = {
    neutral: "from-lavender-500/15 via-lavender-500/6 to-lavender-500/[0.02] border-lavender-500/25",
    lavender: "from-lavender-500/22 via-lavender-500/8 to-lavender-500/[0.04] border-lavender-300/40",
    success: "from-success-500/25 via-success-500/8 to-success-500/[0.04] border-success-500/40",
    warning: "from-warning-500/30 via-warning-500/10 to-warning-500/[0.04] border-warning-500/45",
    danger: "from-danger-500/30 via-danger-500/10 to-danger-500/[0.04] border-danger-500/45",
  } as const;
  return (
    <div className={cn("rounded-[var(--radius-lg)] border bg-[color:var(--color-card)] bg-gradient-to-br p-4", map[tone])}>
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

function Stat({ top, label }: { top: number; label: string }) {
  return (
    <div className="px-2">
      <div className="font-display text-base text-ink-800 tabular-nums">{top}</div>
      <div className="text-[11px] text-ink-400">{label}</div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-1.5">
      <div className="text-[10px] font-medium uppercase tracking-[0.1em] text-ink-400">{label}</div>
      <div className="mt-0.5 text-sm font-medium tabular-nums text-ink-800">{value}</div>
    </div>
  );
}

function DLRow({
  icon,
  label,
  value,
  bold,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className={cn("grid items-center gap-2 py-1.5 text-sm", icon ? "grid-cols-[18px_1fr_auto]" : "grid-cols-[1fr_auto]")}>
      {icon && <span className="text-ink-300">{icon}</span>}
      <span className={cn(bold ? "text-ink-900 font-medium" : "text-ink-400")}>
        {label}
      </span>
      <span className={cn("text-right tabular-nums", bold ? "text-ink-900 font-semibold" : "text-ink-800")}>
        {value}
      </span>
    </div>
  );
}

function CostsBreakdown({
  subtotal,
  freight,
  discount,
  tax,
  taxRate,
  total,
}: {
  subtotal: number;
  freight: number;
  discount: number;
  tax: number;
  taxRate: number;
  total: number;
}) {
  return (
    <div className="flex justify-end px-6 py-4">
      <div className="w-72 space-y-1 text-sm">
        <Row label="Subtotal" value={formatCurrency(subtotal)} />
        {discount > 0 && <Row label="Discount" value={`− ${formatCurrency(discount)}`} />}
        <Row label="Freight" value={formatCurrency(freight)} />
        <Row label={`Tax (${(taxRate * 100).toFixed(2)}%)`} value={formatCurrency(tax)} />
        <Separator className="my-2" />
        <Row label="Total" value={formatCurrency(total)} bold />
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex w-full items-center justify-between">
      <span className={cn(bold ? "text-ink-900 font-medium" : "text-ink-500")}>{label}</span>
      <span className={cn("tabular-nums", bold ? "text-ink-900 font-semibold" : "text-ink-700")}>
        {value}
      </span>
    </div>
  );
}

function LinkedRecordRow({ record }: { record: POLinkedRecord }) {
  const map = {
    backorder: { icon: AlertTriangle, label: "Backorder", tone: "warning" as const },
    transfer: { icon: Package, label: "Transfer", tone: "lavender" as const },
    sale: { icon: Receipt, label: "Sale", tone: "neutral" as const },
    return: { icon: AlertOctagon, label: "Return", tone: "danger" as const },
  } satisfies Record<POLinkedRecord["kind"], { icon: React.ComponentType<{ className?: string }>; label: string; tone: "warning" | "lavender" | "neutral" | "danger" }>;
  const cfg = map[record.kind];
  const Icon = cfg.icon;
  const toneCls = {
    warning: "bg-warning-50 text-warning-700",
    lavender: "bg-lavender-100 text-lavender-700",
    neutral: "bg-ink-100 text-ink-700",
    danger: "bg-danger-50 text-danger-700",
  }[cfg.tone];
  return (
    <li className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
      <div className={cn("grid size-8 place-items-center rounded-md", toneCls)}>
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-lavender-700">{record.ref}</span>
          <Badge variant="outline" className="text-[10px] capitalize">{cfg.label}</Badge>
        </div>
        <div className="text-xs text-ink-500">{record.detail}</div>
      </div>
      <span className="text-[11px] text-ink-400">{formatRelative(record.at)}</span>
      <Button variant="ghost" size="sm">Open</Button>
    </li>
  );
}

function CommentBlock({ comment }: { comment: NonNullable<PurchaseOrder["comments"]>[number] }) {
  return (
    <div className="flex gap-3">
      <Avatar className="size-7 shrink-0 bg-ink-100">
        <AvatarFallback className="text-[10px]">{comment.author.initials}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 leading-snug">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-ink-800">{comment.author.name}</span>
          {comment.internal && <Badge variant="outline" className="text-[10px]">Internal</Badge>}
          <span className="ml-auto text-[11px] text-ink-400">{formatRelative(comment.at)}</span>
        </div>
        <p className="mt-0.5 text-sm text-ink-600">{comment.body}</p>
      </div>
    </div>
  );
}

function ReceivingTab({ po, fillPct }: { po: PurchaseOrder; fillPct: number }) {
  const events = [
    { at: "2026-05-07T08:18:00Z", who: "Jules Rivera", action: "Photo logged for box 2 of 4 (damaged corner)", icon: Camera, tone: "warning" as const },
    { at: "2026-05-07T08:14:00Z", who: "Jules Rivera", action: "Received 8 × XT M8100 Cassette · MAIN bin A-14", icon: PackageCheck, tone: "success" as const },
    { at: "2026-05-07T08:10:00Z", who: "Jules Rivera", action: "Received 24 × XTR HG-901 Chain · MAIN bin A-12", icon: PackageCheck, tone: "success" as const },
    { at: "2026-05-07T08:05:00Z", who: "Jules Rivera", action: "Carton scan started · BOL matched (3 of 4 boxes)", icon: Package, tone: "lavender" as const },
    { at: "2026-05-07T07:02:00Z", who: "FedEx", action: "Delivered · 3 of 4 cartons left at MAIN dock", icon: Truck, tone: "neutral" as const },
  ];
  const toneClass = {
    success: "bg-success-500 ring-success-500/20",
    warning: "bg-warning-500 ring-warning-500/20",
    lavender: "bg-lavender-500 ring-lavender-500/20",
    neutral: "bg-ink-300 ring-ink-300/20",
  };
  return (
    <div className="grid grid-cols-12 gap-6">
      <Card className="col-span-12 lg:col-span-8">
        <CardHeader>
          <CardTitle>Receiving log</CardTitle>
          <CardDescription>
            Every scan and adjustment, tied to a person and a bin. Variances flow into Stock Counts.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <ol className="relative space-y-5 border-l border-[var(--color-border)] pl-4">
            {events.map((e, i) => {
              const Icon = e.icon;
              return (
                <li key={i} className="relative">
                  <span className={cn("absolute -left-[21px] top-1.5 size-2.5 rounded-full ring-4", toneClass[e.tone])} />
                  <div className="text-[11px] text-ink-400">
                    {formatRelative(e.at)} · {formatDate(e.at, { hour: "numeric", minute: "2-digit" })}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <Icon className="size-3.5 text-ink-400" />
                    <span className="text-sm font-medium text-ink-800">{e.action}</span>
                  </div>
                  <div className="text-xs text-ink-500">by {e.who}</div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>

      <div className="col-span-12 lg:col-span-4 space-y-4">
        <Card>
          <CardContent className="p-5">
            <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
              Variance summary
            </div>
            <div className="mt-3 space-y-3">
              <Row label="Lines complete" value={`${po.lines.filter(l => l.receivedQty >= l.expectedQty).length} / ${po.lines.length}`} />
              <Row label="Units received" value={`${po.lines.reduce((s, l) => s + l.receivedQty, 0)} / ${po.lines.reduce((s, l) => s + l.expectedQty, 0)}`} />
              <Row label="Backorders" value={String(po.lines.filter(l => l.backorder).length)} />
              <Row label="Damaged photos" value="1" />
            </div>
            <Progress className="mt-4" value={fillPct} tone="lavender" />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-lavender-50 to-periwinkle-100/40 border-lavender-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-lavender-700">
              <Truck className="size-3.5" /> Lightspeed write-back
            </div>
            <p className="mt-2 text-sm text-ink-700">
              Closing this PO will push <strong>4 inventory adjustments</strong> back to X-Series — once Phase 2 is enabled.
            </p>
            <Separator className="my-3 bg-lavender-200/60" />
            <Button variant="ghost" size="sm" className="w-full">
              Preview adjustments
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ShippingTab({ po }: { po: PurchaseOrder }) {
  if (!po.tracking) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-ink-100 text-ink-500">
            <Truck className="size-6" />
          </div>
          <h3 className="mt-4 font-display text-xl text-ink-900">No tracking attached</h3>
          <p className="mt-1 text-sm text-ink-500">
            Add a carrier and tracking number to see live transit events here.
          </p>
          <Button variant="primary" size="sm" className="mt-4">
            <Truck className="size-3.5" /> Add tracking
          </Button>
        </CardContent>
      </Card>
    );
  }
  const t = po.tracking;
  return (
    <div className="grid grid-cols-12 gap-6">
      <Card className="col-span-12 lg:col-span-8">
        <CardHeader>
          <CardTitle>Tracking events</CardTitle>
          <CardDescription>
            {t.carrier} · {t.service} · {t.trackingNumber}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <ol className="relative space-y-5 border-l border-[var(--color-border)] pl-4">
            {t.events.map((e, i) => (
              <li key={i} className="relative">
                <span className={cn(
                  "absolute -left-[21px] top-1.5 size-2.5 rounded-full ring-4",
                  i === 0 ? "bg-lavender-500 ring-lavender-500/15" : "bg-ink-300 ring-ink-300/20"
                )} />
                <div className="text-[11px] text-ink-400">
                  {formatRelative(e.at)} · {formatDate(e.at, { hour: "numeric", minute: "2-digit" })}
                </div>
                <div className="text-sm font-medium text-ink-800">{e.label}</div>
                {e.city && <div className="text-xs text-ink-500">{e.city}</div>}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <div className="col-span-12 lg:col-span-4 space-y-4">
        <Card>
          <CardContent className="p-5">
            <div className="grid grid-cols-3 divide-x divide-[var(--color-border)] text-center">
              <Mini label="Cartons" value={String(t.cartons ?? 1)} />
              <Mini label="Weight" value={t.weightLbs ? `${t.weightLbs} lb` : "—"} />
              <Mini label="ETA" value={t.eta ? formatDate(t.eta, { weekday: "short" }) : "—"} />
            </div>
            <Separator className="my-4" />
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
                  Tracking #
                </div>
                <div className="mt-1 font-mono text-sm text-ink-800">{t.trackingNumber}</div>
              </div>
              <Button variant="ghost" size="icon" aria-label="Copy">
                <Copy className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DocumentsTab({ documents }: { documents: PODocument[] }) {
  if (!documents.length) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-ink-100 text-ink-500">
            <FileText className="size-6" />
          </div>
          <h3 className="mt-4 font-display text-xl text-ink-900">No documents yet</h3>
          <p className="mt-1 text-sm text-ink-500">
            Vendor invoices, packing slips, and damage photos land here automatically.
          </p>
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Documents</CardTitle>
          <CardDescription>
            Auto-attached from vendor email + receiving scans, plus anything you upload.
          </CardDescription>
        </div>
        <Button variant="primary" size="sm">
          <ArrowUpRight className="size-3.5" /> Upload
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {documents.map((d) => (
            <DocumentRow key={d.id} doc={d} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function DocumentRow({ doc }: { doc: PODocument }) {
  const cfg = {
    "po-pdf": { icon: FileText, tone: "lavender" as const, label: "PO PDF" },
    "vendor-invoice": { icon: Receipt, tone: "neutral" as const, label: "Vendor invoice" },
    "packing-slip": { icon: Package, tone: "neutral" as const, label: "Packing slip" },
    freight: { icon: Truck, tone: "neutral" as const, label: "Freight" },
    "credit-memo": { icon: Receipt, tone: "warning" as const, label: "Credit memo" },
    photo: { icon: ImageIcon, tone: "warning" as const, label: "Photo" },
  };
  const c = cfg[doc.kind];
  const Icon = c.icon;
  const toneCls = {
    lavender: "bg-lavender-100 text-lavender-700",
    neutral: "bg-ink-100 text-ink-700",
    warning: "bg-warning-50 text-warning-700",
  }[c.tone];
  return (
    <li className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[color:var(--color-card-strong)] p-3 transition-colors hover:border-lavender-200 hover:bg-lavender-50/40">
      <div className={cn("grid size-9 place-items-center rounded-md", toneCls)}>
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-ink-800">{doc.name}</div>
        <div className="text-[11px] text-ink-400">
          {c.label} · {doc.size} · {doc.uploadedBy ?? "—"}
        </div>
      </div>
      <Button variant="ghost" size="icon" aria-label="Download">
        <Download className="size-4" />
      </Button>
    </li>
  );
}

function ActivityTab({ po }: { po: PurchaseOrder }) {
  const events = [
    { at: "2026-05-07T08:18:00Z", title: "Damage photo attached to PO", sub: "Jules Rivera · Box-2-of-4-damaged-corner.jpg", tone: "warning" as const },
    { at: "2026-05-07T08:14:00Z", title: "Partial receive · 8 of 12 cassettes", sub: "Jules Rivera · MAIN bin A-14", tone: "success" as const },
    { at: "2026-05-07T08:10:00Z", title: "Partial receive · 24 of 24 chains", sub: "Jules Rivera · MAIN bin A-12", tone: "success" as const },
    { at: "2026-05-04T11:30:00Z", title: "Vendor confirmed shipment", sub: "Dana K. (QBP) · cassettes short by 4, ETA 5 days", tone: "lavender" as const },
    { at: "2026-05-04T11:12:00Z", title: "Vendor invoice uploaded", sub: "QBP-INV-882441.pdf · 211 KB", tone: "neutral" as const },
    { at: "2026-04-29T16:00:00Z", title: "Auto-draft transfer queued", sub: "TR-3041 · MAIN → KAN once received", tone: "lavender" as const },
    { at: "2026-04-29T15:35:00Z", title: "Note added", sub: `Mara Salt · "Pulled this from velocity — cassettes and chains are 7+ days deep on cover."`, tone: "neutral" as const },
    { at: "2026-04-29T15:33:00Z", title: "Sent to vendor", sub: "Emailed dana@qbp.com · auto-acknowledged at 15:34", tone: "lavender" as const },
    { at: "2026-04-29T15:22:00Z", title: "Approved", sub: "Mara Salt · within reorder budget · supply terms locked", tone: "success" as const },
    { at: "2026-04-29T15:18:00Z", title: "Drafted from velocity suggestions", sub: "Kolob suggested 3 of 4 lines from 14d sales", tone: "neutral" as const },
  ];
  const toneClass = {
    success: "bg-success-500 ring-success-500/20",
    warning: "bg-warning-500 ring-warning-500/20",
    lavender: "bg-lavender-500 ring-lavender-500/20",
    neutral: "bg-ink-300 ring-ink-300/20",
  };
  return (
    <div className="grid grid-cols-12 gap-6">
      <Card className="col-span-12 lg:col-span-8">
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>Full audit log for {po.number}.</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <ol className="relative space-y-5 border-l border-[var(--color-border)] pl-4">
            {events.map((e, i) => (
              <li key={i} className="relative">
                <span className={cn("absolute -left-[21px] top-1.5 size-2.5 rounded-full ring-4", toneClass[e.tone])} />
                <div className="text-[11px] text-ink-400">
                  {formatRelative(e.at)} · {formatDate(e.at, { hour: "numeric", minute: "2-digit" })}
                </div>
                <div className="text-sm font-medium text-ink-800">{e.title}</div>
                <div className="text-xs text-ink-500">{e.sub}</div>
              </li>
            ))}
          </ol>
          <Button variant="ghost" size="sm" className="mt-4">
            <History className="size-3.5" /> Export audit trail
          </Button>
        </CardContent>
      </Card>

      <div className="col-span-12 lg:col-span-4 space-y-4">
        {po.comments && po.comments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Comments</CardTitle>
              <CardDescription>Internal + vendor thread.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {po.comments.map((c) => (
                <CommentBlock key={c.id} comment={c} />
              ))}
              <Separator />
              <div className="flex items-start gap-2">
                <Avatar className="size-7 shrink-0 bg-lavender-100 text-lavender-700">
                  <AvatarFallback className="text-[10px]">MS</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <textarea
                    className="w-full resize-none rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[color:var(--color-card-strong)] p-2 text-sm placeholder:text-ink-300 focus-visible:outline-none focus-visible:border-lavender-300 focus-visible:ring-2 focus-visible:ring-lavender-200/60"
                    placeholder="Add a comment…"
                    rows={2}
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px]">Internal only</Badge>
                    <Button size="sm">Comment</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

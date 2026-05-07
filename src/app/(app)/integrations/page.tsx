import * as React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  CircleDot,
  Clock,
  ExternalLink,
  Plug,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Constellation } from "@/components/brand/constellation";
import { cn } from "@/lib/cn";

interface EntityRow {
  entity: string;
  description: string;
  direction: "in" | "out" | "two-way";
  count: number;
  status: "live" | "phase-2" | "off";
  lastAt?: string;
}

const ENTITIES: EntityRow[] = [
  { entity: "Products", description: "Items, variants, brands, types, tags", direction: "in", count: 412, status: "live", lastAt: "6 min ago" },
  { entity: "Inventory by outlet", description: "On-hand, reorder point, putaway", direction: "in", count: 1247, status: "live", lastAt: "6 min ago" },
  { entity: "Suppliers", description: "Supplier records & supply prices", direction: "in", count: 28, status: "live", lastAt: "2 hr ago" },
  { entity: "Outlets", description: "Lightspeed shop / outlet → Kolob locations", direction: "in", count: 3, status: "live", lastAt: "today" },
  { entity: "Sales (read-only)", description: "Sale lines for velocity & dead-stock signals", direction: "in", count: 9462, status: "live", lastAt: "just now" },
  { entity: "Customers", description: "Optional — only when you opt in", direction: "in", count: 0, status: "off" },
  { entity: "Stock orders → write-back", description: "Push completed receives back to Lightspeed", direction: "out", count: 0, status: "phase-2" },
  { entity: "Inventory adjustments → write-back", description: "Counts and corrections push back", direction: "out", count: 0, status: "phase-2" },
  { entity: "Webhooks", description: "Real-time updates where X-Series exposes them", direction: "in", count: 4, status: "live", lastAt: "live" },
];

export default function IntegrationsPage() {
  return (
    <>
      <Topbar
        title="Integrations"
        subtitle="Lightspeed X-Series · connected"
      />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="integrations"
          collapsedLabel="Lightspeed lives in Kolob's orbit"
          collapsedHint="Lightspeed X-Series · connected · 6 of 9 entities live"
        >
          <PageHeader
            eyebrow="Connections"
            title="Lightspeed lives in Kolob's orbit"
            description="Kolob runs as a polished alternative interface to Lightspeed. Your X-Series account stays the system of record for retail; Kolob takes over purchasing, receiving, and inventory orchestration."
            actions={
              <>
                <Button variant="secondary" size="sm">
                  <RefreshCcw className="size-3.5" /> Sync now
                </Button>
                <Button variant="primary" size="sm">
                  <Sparkles className="size-3.5" /> Run health check
                </Button>
              </>
            }
          />
        </CollapsibleOverview>

        {/* Hero connection card */}
        <Card className="relative mb-6 overflow-hidden p-0">
          <div className="bg-celestial relative h-44 text-white">
            <div className="absolute inset-0 grid-stars opacity-60" />
            <Constellation className="opacity-30 text-white" density={22} />
            <div className="relative z-10 flex h-full items-center gap-6 px-8">
              <div className="flex items-center gap-4">
                <LightspeedMark />
                <div className="text-2xl font-display tracking-tight text-white/80">
                  ↔
                </div>
                <KolobOrb />
              </div>
              <div className="ml-2 max-w-md">
                <div className="text-[11px] uppercase tracking-[0.18em] text-[#E8E0FF]/80">
                  Connected account
                </div>
                <div className="mt-1 font-display text-2xl text-white">
                  Zion Cyclery · X-Series
                </div>
                <div className="mt-1 text-sm text-[#E8E0FF]/80">
                  3 outlets · OAuth scopes minimal · token rotates automatically
                </div>
              </div>
              <div className="ml-auto flex flex-col items-end gap-2">
                <Badge variant="success">
                  <CheckCircle2 className="size-2.5" /> Healthy
                </Badge>
                <div className="text-[11px] text-[#E8E0FF]/70">
                  Last full sync · 6 min ago
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 px-8 py-5 md:grid-cols-4">
            <Stat label="Entities live" value="6 / 9" hint="3 are Phase-2" />
            <Stat label="Daily API calls" value="11,421" hint="Well under your rate limit" />
            <Stat label="Token expires" value="in 49 min" hint="Auto-refresh on" />
            <Stat label="Audit events" value="38" hint="Last 24 hours" />
          </div>
        </Card>

        {/* Entity matrix */}
        <Card className="mb-6">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Entity coverage</CardTitle>
              <CardDescription>
                Read sync is live now. Write-back ships in Phase 2 once we&apos;ve validated against your data.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              <ExternalLink className="size-3.5" /> X-Series docs
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-[var(--color-border)]">
              {ENTITIES.map((e) => (
                <li key={e.entity} className="grid grid-cols-12 items-center gap-4 px-6 py-3.5">
                  <div className="col-span-12 md:col-span-5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-ink-800">
                        {e.entity}
                      </span>
                      <DirectionBadge direction={e.direction} />
                    </div>
                    <div className="mt-0.5 text-xs text-ink-500">{e.description}</div>
                  </div>
                  <div className="col-span-4 md:col-span-2 text-sm tabular-nums text-ink-700">
                    {e.count > 0 ? e.count.toLocaleString() : "—"}
                  </div>
                  <div className="col-span-4 md:col-span-3 text-xs text-ink-400">
                    {e.lastAt ?? <span className="italic">not running</span>}
                  </div>
                  <div className="col-span-4 md:col-span-2 flex justify-end">
                    <StatusPill status={e.status} />
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Conflict + write-back posture */}
        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 lg:col-span-7">
            <CardHeader>
              <CardTitle>Source of truth — by entity</CardTitle>
              <CardDescription>
                Where conflicts can happen, Kolob defers to whichever system you&apos;ve marked authoritative. Field-level overrides are supported on Products.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="space-y-3 text-sm">
                <SOTRow
                  entity="Retail catalog"
                  who="Lightspeed"
                  detail="Product names, retail prices, brand & type live in X-Series; Kolob mirrors and links."
                />
                <SOTRow
                  entity="On-hand inventory"
                  who="Lightspeed"
                  detail="Sales reduce stock; Kolob receives lift it. Phase-2 lets Kolob write adjustments back."
                />
                <SOTRow
                  entity="Purchase orders"
                  who="Kolob"
                  detail="POs, supplier comms, receiving, and vendor performance all live here."
                />
                <SOTRow
                  entity="Suppliers & supply pricing"
                  who="Either"
                  detail="Field-level merge — newest wins by default, with manual override."
                />
                <SOTRow
                  entity="Sales history"
                  who="Lightspeed"
                  detail="Read-only into Kolob for velocity, margin, and dead-stock signals."
                />
              </ul>
            </CardContent>
          </Card>

          <Card className="col-span-12 lg:col-span-5">
            <CardHeader>
              <CardTitle>Other connections</CardTitle>
              <CardDescription>Coming next as Kolob grows beyond Lightspeed.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <ConnectorRow
                name="Renta"
                meaning="Link sellable retail SKUs to rental fleet items."
                status="phase-2"
              />
              <ConnectorRow
                name="QuickBooks Online"
                meaning="Export landed cost & vendor bills."
                status="phase-2"
              />
              <ConnectorRow
                name="Shopify"
                meaning="Optional alternative to X-Series web channel."
                status="phase-3"
              />
              <ConnectorRow
                name="Slack"
                meaning="PO + receiving alerts in your shop channel."
                status="phase-2"
              />
              <Separator className="my-1" />
              <div className="flex items-center gap-2 rounded-[var(--radius-md)] bg-lavender-50 px-3 py-2 text-xs text-lavender-800">
                <ShieldCheck className="size-3.5" />
                Kolob requests minimal OAuth scopes and stores tokens encrypted at rest.
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div>
      <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-400">
        {label}
      </div>
      <div className="mt-1 font-display text-xl text-ink-900">{value}</div>
      <div className="text-[11px] text-ink-400">{hint}</div>
    </div>
  );
}

function DirectionBadge({ direction }: { direction: EntityRow["direction"] }) {
  const map = {
    in: { label: "Read", icon: ArrowDownLeft, cls: "text-lavender-700 border-lavender-200 bg-lavender-50" },
    out: { label: "Write", icon: ArrowUpRight, cls: "text-warning-700 border-warning-500/30 bg-warning-50" },
    "two-way": { label: "Two-way", icon: RefreshCcw, cls: "text-ink-700 border-ink-200 bg-ink-100" },
  } as const;
  const { label, icon: Icon, cls } = map[direction];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-medium", cls)}>
      <Icon className="size-2.5" /> {label}
    </span>
  );
}

function StatusPill({ status }: { status: EntityRow["status"] }) {
  if (status === "live") {
    return <Badge variant="success"><CircleDot className="size-2.5" /> Live</Badge>;
  }
  if (status === "phase-2") {
    return <Badge variant="lavender"><Clock className="size-2.5" /> Phase 2</Badge>;
  }
  return <Badge variant="outline"><XCircle className="size-2.5" /> Off</Badge>;
}

function SOTRow({ entity, who, detail }: { entity: string; who: string; detail: string }) {
  const tone =
    who === "Lightspeed"
      ? "lavender" as const
      : who === "Kolob"
      ? "solid" as const
      : "neutral" as const;
  return (
    <li className="flex flex-col gap-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[color:var(--color-card-strong)] p-3 md:flex-row md:items-center">
      <div className="md:w-44">
        <div className="text-sm font-medium text-ink-800">{entity}</div>
        <Badge variant={tone} className="mt-1">
          {who}
        </Badge>
      </div>
      <div className="text-xs text-ink-500 md:flex-1">{detail}</div>
    </li>
  );
}

function ConnectorRow({
  name,
  meaning,
  status,
}: {
  name: string;
  meaning: string;
  status: "phase-2" | "phase-3";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] p-3">
      <div className="flex items-center gap-3">
        <div className="grid size-8 place-items-center rounded-md bg-ink-100 text-ink-600">
          <Plug className="size-4" />
        </div>
        <div>
          <div className="text-sm font-medium text-ink-800">{name}</div>
          <div className="text-[11px] text-ink-400">{meaning}</div>
        </div>
      </div>
      <Badge variant={status === "phase-2" ? "lavender" : "outline"}>
        {status === "phase-2" ? "Phase 2" : "Phase 3"}
      </Badge>
    </div>
  );
}

function LightspeedMark() {
  return (
    <div className="grid size-14 place-items-center rounded-[var(--radius-lg)] bg-white shadow-[0_10px_30px_-10px_rgba(255,255,255,0.4)]">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-label="Lightspeed">
        <path
          d="M9 4 L18 4 L13 14 L23 14 L11 28 L15 18 L7 18 Z"
          fill="#E73E2A"
        />
      </svg>
    </div>
  );
}

function KolobOrb() {
  return (
    <div className="relative grid size-14 place-items-center rounded-full bg-gradient-to-br from-lavender-300 to-[#0F0E2A] shadow-[0_10px_30px_-10px_rgba(157,123,255,0.6)]">
      <div className="size-7 rounded-full bg-gradient-to-br from-white/30 to-transparent border border-white/40" />
    </div>
  );
}

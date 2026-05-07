import * as React from "react";
import { Bell, ChevronRight, Globe2, Lock, Palette, Receipt, Users2 } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const groups = [
  { name: "Workspace", items: [
    { icon: Globe2, label: "Organization", desc: "Name, time zone, currency", value: "Zion Cyclery · America/Denver · USD" },
    { icon: Palette, label: "Branding", desc: "Logo and palette overrides for printed POs", value: "Default Kolob theme" },
  ]},
  { name: "People & access", items: [
    { icon: Users2, label: "Roles & permissions", desc: "Owner, Buyer, Floor, Mechanic, Sales", value: "5 roles · 12 members" },
    { icon: Lock, label: "Security", desc: "SSO, audit log, session policy", value: "Google Workspace SSO" },
  ]},
  { name: "Operations", items: [
    { icon: Receipt, label: "Tax & accounting", desc: "Tax rates per outlet · QBO export", value: "7.25% · Springdale" },
    { icon: Bell, label: "Notifications", desc: "Slack, email, mobile push for receiving alerts", value: "Slack #shop-floor" },
  ]},
];

export default function SettingsPage() {
  return (
    <>
      <Topbar title="Settings" />
      <main className="flex-1 px-8 py-8">
        <PageHeader
          eyebrow="Workspace"
          title="The dials behind your shop"
          description="Most of these come pre-configured from your Lightspeed connection. Override anything Kolob-specific here."
        />
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.name}>
              <h2 className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">
                {g.name}
              </h2>
              <Card className="divide-y divide-[var(--color-border)] overflow-hidden">
                {g.items.map((it) => {
                  const Icon = it.icon;
                  return (
                    <button
                      key={it.label}
                      className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-lavender-50/50"
                    >
                      <div className="grid size-9 place-items-center rounded-[var(--radius-md)] bg-ink-100 text-ink-600">
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-ink-800">{it.label}</div>
                        <div className="text-[11px] text-ink-400">{it.desc}</div>
                      </div>
                      <Badge variant="outline">{it.value}</Badge>
                      <ChevronRight className="size-4 text-ink-300" />
                    </button>
                  );
                })}
              </Card>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}

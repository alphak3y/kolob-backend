import * as React from "react";
import { Plus } from "lucide-react";
import { Topbar } from "@/components/shell/topbar";
import { PageHeader } from "@/components/shell/page-header";
import { CollapsibleOverview } from "@/components/shell/collapsible-overview";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const team = [
  { name: "Mara Salt", initials: "MS", role: "Owner", outlets: ["MAIN", "KAN", "WS"], lastSeen: "2 min ago" },
  { name: "Jules Rivera", initials: "JR", role: "Buyer · Receiver", outlets: ["MAIN"], lastSeen: "now" },
  { name: "Tessa Chen", initials: "TC", role: "Floor lead", outlets: ["KAN"], lastSeen: "1 hr ago" },
  { name: "Eli Brooks", initials: "EB", role: "Mechanic", outlets: ["WS"], lastSeen: "Yesterday" },
  { name: "Ana Vega", initials: "AV", role: "Sales", outlets: ["MAIN", "KAN"], lastSeen: "3 hr ago" },
];

export default function TeamPage() {
  return (
    <>
      <Topbar title="Team" subtitle={`${team.length} members across 3 outlets`} />
      <main className="flex-1 px-8 py-8">
        <CollapsibleOverview
          storageKey="team"
          collapsedLabel="Who's on the floor"
          collapsedHint={`${team.length} members across 3 outlets`}
        >
          <PageHeader
            eyebrow="Workspace"
            title="Who's on the floor"
            description="Roles map to permissions. Assign outlets so receiving and counts route to the right person."
            actions={
              <Button variant="primary" size="sm">
                <Plus className="size-3.5" /> Invite member
              </Button>
            }
          />
        </CollapsibleOverview>
        <Card className="overflow-hidden">
          <ul className="divide-y divide-[var(--color-border)]">
            {team.map((m) => (
              <li key={m.name} className="flex items-center gap-4 px-6 py-4">
                <div className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-lavender-200 to-periwinkle-300 text-sm font-semibold text-lavender-800">
                  {m.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-ink-800">{m.name}</div>
                  <div className="text-[11px] text-ink-400">
                    {m.role} · last active {m.lastSeen}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {m.outlets.map((o) => (
                    <Badge key={o} variant="outline" className="font-mono text-[10px]">
                      {o}
                    </Badge>
                  ))}
                </div>
                <Button variant="ghost" size="sm">Manage</Button>
              </li>
            ))}
          </ul>
        </Card>
      </main>
    </>
  );
}

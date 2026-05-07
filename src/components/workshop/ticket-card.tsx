import * as React from "react";
import {
  AlertTriangle,
  Bike,
  CalendarClock,
  CheckCircle2,
  Clock,
  Hammer,
  User,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TicketPriorityBadge } from "@/components/status/ticket-status-badge";
import type { Mechanic, WorkshopTicket } from "@/lib/fixtures/types";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/cn";

const accentByPriority = {
  asap: "from-danger-500/30 via-danger-500/10 to-transparent border-l-danger-500/60",
  urgent: "from-warning-500/30 via-warning-500/10 to-transparent border-l-warning-500/60",
  normal: "from-lavender-500/15 via-lavender-500/5 to-transparent border-l-lavender-500/30",
} as const;

export function TicketCard({
  ticket,
  mechanic,
  dimmed,
}: {
  ticket: WorkshopTicket;
  mechanic?: Mechanic | null;
  dimmed?: boolean;
}) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden p-0 transition-all duration-200 ease-[var(--ease-out-celestial)] hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-16px_rgba(157,123,255,0.25)]",
        dimmed && "opacity-60 hover:opacity-90"
      )}
    >
      <div
        className={cn(
          "border-l-2 bg-gradient-to-br p-4",
          accentByPriority[ticket.priority]
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-medium text-lavender-700">
                {ticket.ticketNumber}
              </span>
              <TicketPriorityBadge priority={ticket.priority} />
              {ticket.bike.isShopFleet && (
                <Badge variant="outline" className="text-[10px]">
                  Shop fleet
                </Badge>
              )}
            </div>
            <div className="text-sm font-medium text-ink-800 leading-snug">
              {ticket.issue}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-500">
              <Bike className="size-3 text-ink-400" />
              <span className="truncate">{ticket.bike.name}</span>
            </div>
          </div>
          {ticket.status === "done" ? (
            <CheckCircle2 className="size-4 shrink-0 text-success-500" />
          ) : ticket.status === "working" ? (
            <Hammer className="size-4 shrink-0 text-lavender-600" />
          ) : (
            <Clock className="size-4 shrink-0 text-warning-500" />
          )}
        </div>

        {ticket.notes && (
          <div className="mt-2 flex items-start gap-1.5 rounded bg-warning-50 px-2 py-1.5 text-[11px] text-warning-700">
            <AlertTriangle className="size-3 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{ticket.notes}</span>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar className="size-6 shrink-0 bg-ink-100 text-lavender-700">
              <AvatarFallback className="text-[10px]">
                {ticket.customer.initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[11px] font-medium text-ink-700">
                {ticket.customer.name}
              </div>
              {ticket.promisedAt && (
                <div className="flex items-center gap-1 text-[10px] text-ink-400">
                  <CalendarClock className="size-2.5" />
                  Due {formatRelative(ticket.promisedAt)}
                </div>
              )}
            </div>
          </div>
          {mechanic ? (
            <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-lavender-50 px-2 py-0.5 text-[10px] font-medium text-lavender-700">
              <Avatar className="size-4 bg-lavender-200 text-lavender-800">
                <AvatarFallback className="text-[8px]">
                  {mechanic.initials}
                </AvatarFallback>
              </Avatar>
              {mechanic.name.split(" ")[0]}
            </div>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-warning-500/40 bg-warning-50 px-2 py-0.5 text-[10px] font-medium text-warning-700">
              <User className="size-2.5" /> Unassigned
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

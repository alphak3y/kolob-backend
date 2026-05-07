import * as React from "react";
import { CheckCircle2, Clock, Hammer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TicketPriority, TicketStatus } from "@/lib/fixtures/types";

const STATUS_MAP: Record<
  TicketStatus,
  {
    label: string;
    variant: React.ComponentProps<typeof Badge>["variant"];
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  working: { label: "Working", variant: "lavender", Icon: Hammer },
  waiting: { label: "Up Next", variant: "warning", Icon: Clock },
  done: { label: "Done", variant: "success", Icon: CheckCircle2 },
};

const PRIORITY_MAP: Record<
  TicketPriority,
  { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }
> = {
  asap: { label: "ASAP", variant: "danger" },
  urgent: { label: "Urgent", variant: "warning" },
  normal: { label: "Normal", variant: "outline" },
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { label, variant, Icon } = STATUS_MAP[status];
  return (
    <Badge variant={variant}>
      <Icon className="size-2.5" /> {label}
    </Badge>
  );
}

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  if (priority === "normal") return null;
  const { label, variant } = PRIORITY_MAP[priority];
  return <Badge variant={variant}>{label}</Badge>;
}

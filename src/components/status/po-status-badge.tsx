import * as React from "react";
import { Badge } from "@/components/ui/badge";
import type { POStatus } from "@/lib/fixtures/types";

const map: Record<
  POStatus,
  { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }
> = {
  draft: { label: "Draft", variant: "outline" },
  sent: { label: "Sent", variant: "lavender" },
  partial: { label: "Partial", variant: "warning" },
  received: { label: "Received", variant: "success" },
  closed: { label: "Closed", variant: "neutral" },
  overdue: { label: "Overdue", variant: "danger" },
};

export function POStatusBadge({ status }: { status: POStatus }) {
  const { label, variant } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { TableRow } from "@/components/ui/table";
import { cn } from "@/lib/cn";

export function POListRow({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const href = `/purchase-orders/${id}`;
  return (
    <TableRow
      className={cn("cursor-pointer", className)}
      onClick={() => router.push(href)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(href);
        }
      }}
      onMouseEnter={() => router.prefetch(href)}
      tabIndex={0}
      role="link"
    >
      {children}
    </TableRow>
  );
}

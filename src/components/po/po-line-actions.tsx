"use client";

import * as React from "react";
import {
  AlertOctagon,
  Box,
  Copy,
  Edit3,
  ExternalLink,
  MoreHorizontal,
  PackagePlus,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function POLineActions({ sku }: { sku: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={`Actions for ${sku}`}
          className="grid size-7 place-items-center rounded-md text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-300/60"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Line · {sku}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <PackagePlus /> Receive partial…
          <DropdownMenuShortcut>R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Edit3 /> Edit qty / cost
          <DropdownMenuShortcut>E</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Box /> Putaway location…
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <ExternalLink /> Open product
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy /> Duplicate line
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <AlertOctagon /> Mark damaged…
        </DropdownMenuItem>
        <DropdownMenuItem danger>
          <Trash2 /> Remove line
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import * as React from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen items-start">
        <div className="sticky top-0 self-start">
          <Sidebar />
        </div>
        <div className="flex min-h-screen flex-1 flex-col">
          {children}
        </div>
      </div>
    </TooltipProvider>
  );
}

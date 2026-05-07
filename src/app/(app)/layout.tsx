import * as React from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileShell } from "@/components/shell/mobile-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <MobileShell>
        <div className="flex min-h-screen items-start">
          {/* Desktop sidebar — hidden on mobile, shown via drawer instead */}
          <div className="sticky top-0 hidden self-start md:block">
            <Sidebar />
          </div>
          <div className="flex min-h-screen min-w-0 flex-1 flex-col pb-14 md:pb-0">
            {children}
          </div>
        </div>
      </MobileShell>
    </TooltipProvider>
  );
}

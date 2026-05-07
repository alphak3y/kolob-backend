"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Sidebar } from "@/components/shell/sidebar";
import { MobileBottomNav } from "@/components/shell/mobile-bottom-nav";

interface MobileShellContextValue {
  openMenu: () => void;
}

const MobileShellContext = React.createContext<MobileShellContextValue | null>(null);

export function useMobileShell() {
  return React.useContext(MobileShellContext);
}

export function MobileShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  // Close drawer on route change
  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <MobileShellContext.Provider value={{ openMenu: () => setOpen(true) }}>
      {children}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="p-0">
          <Sidebar />
        </SheetContent>
      </Sheet>
      <MobileBottomNav onMenuClick={() => setOpen(true)} />
    </MobileShellContext.Provider>
  );
}

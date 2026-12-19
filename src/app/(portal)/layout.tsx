import { Suspense, type ReactNode } from "react";
import { DesktopSidebar, DesktopUtilityBar, MobileBottomNav } from "@/components/PortalNavigation";
import NextVisitCard from "@/components/NextVisitCard";
import UserMenu, { UserMenuFallback } from "@/components/auth/UserMenu";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="portal-shell">
      <DesktopSidebar nextVisit={<Suspense fallback={null}><NextVisitCard /></Suspense>} />
      <div className="portal-main">
        <DesktopUtilityBar userMenu={<Suspense fallback={<UserMenuFallback />}><UserMenu /></Suspense>} />
        <main className="portal-content">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}

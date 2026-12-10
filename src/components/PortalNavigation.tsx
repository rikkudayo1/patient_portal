"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, FileText, HeartPulse, House, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: House },
  { href: "/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/results", label: "Results", icon: FileText },
  { href: "/profile", label: "Profile", icon: UserRound },
];

function NavigationLinks({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className={cn("portal-nav-links", compact && "portal-nav-links-compact")}>
      {items.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={cn("portal-nav-link", active && "portal-nav-link-active")}
            href={href}
            key={href}
          >
            <Icon aria-hidden="true" size={19} strokeWidth={active ? 2.4 : 1.9} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function DesktopSidebar() {
  return (
    <aside className="portal-sidebar">
      <Link aria-label="BioCare home" className="brand" href="/">
        <span className="brand-mark"><HeartPulse aria-hidden="true" size={21} /></span>
        <span>BioCare</span>
      </Link>
      <NavigationLinks />
      <div className="sidebar-help">
        <span className="sidebar-help-icon"><HeartPulse size={18} /></span>
        <strong>Here for your health</strong>
        <span>Your care team is always close by.</span>
      </div>
      <div className="sidebar-user">
        <span className="avatar">S</span>
        <span><strong>Sarinya</strong><small>Patient account</small></span>
      </div>
    </aside>
  );
}

export function MobileBottomNav() {
  return <div className="mobile-nav-wrap"><NavigationLinks compact /></div>;
}

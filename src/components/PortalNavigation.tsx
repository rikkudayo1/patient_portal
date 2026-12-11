"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, FileText, HeartPulse, House, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";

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
            <span aria-hidden="true" className="portal-nav-icon"><Icon size={19} strokeWidth={active ? 2.3 : 1.9} /></span>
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
      <p className="sidebar-section-label">Workspace</p>
      <NavigationLinks />
      <div className="sidebar-help">
        <span aria-hidden="true" className="sidebar-help-icon"><HeartPulse size={18} /></span>
        <span className="sidebar-help-copy"><strong>Here for your health</strong><span>Your care team is always close by.</span></span>
      </div>
    </aside>
  );
}

export function DesktopUtilityBar() {
  const pathname = usePathname();

  return (
    <header aria-label="Portal utilities" className="desktop-utility-bar">
      <Link aria-label="BioCare home" className="brand" href="/">
        <span className="brand-mark"><HeartPulse aria-hidden="true" size={21} /></span>
        <span>BioCare</span>
      </Link>
      <div className="utility-bar-actions">
        {pathname === "/" && <button aria-label="Notifications" className="icon-button" type="button"><Bell aria-hidden="true" size={19} /></button>}
        <ThemeToggle />
        <Link aria-label="Open Sarinya’s profile" className="utility-profile" href="/profile">
          <span className="avatar">S</span>
          <span className="utility-profile-copy"><strong>Sarinya</strong><small>Patient account</small></span>
          <UserRound aria-hidden="true" className="utility-profile-icon" size={16} />
        </Link>
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  return <div className="mobile-nav-wrap"><NavigationLinks compact /></div>;
}

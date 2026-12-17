"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Bell, CalendarDays, Clock3, FileText, FolderHeart, HeartPulse, House, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import ThemeToggle from "@/components/ThemeToggle";
import { PortalSearchBar } from "@/components/PortalSearch";
import { appointments, sortAppointmentsByDate } from "@/lib/portal-data";

type NavItem = { href: string; label: string; icon: typeof House };

const generalItems: NavItem[] = [
  { href: "/", label: "Dashboard", icon: House },
  { href: "/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/results", label: "Results", icon: FileText },
  { href: "/records", label: "Records", icon: FolderHeart },
];
const accountItems: NavItem[] = [{ href: "/profile", label: "Profile", icon: UserRound }];
const mobileItems: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/appointments", label: "Visits", icon: CalendarDays },
  { href: "/results", label: "Results", icon: FileText },
  { href: "/profile", label: "Profile", icon: UserRound },
];

const nextAppointment = sortAppointmentsByDate(appointments.filter((appointment) => appointment.status === "Upcoming"))[0];

// usePathname() is request data on dynamic routes (e.g. /results/[id]), so the
// active state streams in behind Suspense; the fallback shows the same links unhighlighted.
function NavigationLinks({ items, label, compact = false }: { items: NavItem[]; label: string; compact?: boolean }) {
  return (
    <Suspense fallback={<NavigationLinkList compact={compact} items={items} label={label} pathname={null} />}>
      <ActiveNavigationLinks compact={compact} items={items} label={label} />
    </Suspense>
  );
}

function ActiveNavigationLinks(props: { items: NavItem[]; label: string; compact: boolean }) {
  return <NavigationLinkList {...props} pathname={usePathname()} />;
}

function NavigationLinkList({ items, label, compact, pathname }: { items: NavItem[]; label: string; compact: boolean; pathname: string | null }) {
  return (
    <nav aria-label={label} className={cn("portal-nav-links", compact && "portal-nav-links-compact")}>
      {items.map(({ href, label: itemLabel, icon: Icon }) => {
        const active = pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={cn("portal-nav-link", active && "portal-nav-link-active")}
            href={href}
            key={href}
            title={compact ? undefined : itemLabel}
          >
            <span aria-hidden="true" className="portal-nav-icon"><Icon size={19} strokeWidth={active ? 2.3 : 1.9} /></span>
            <span className="portal-nav-label">{itemLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function DesktopSidebar() {
  return (
    <aside className="portal-sidebar">
      <Link aria-label="BioCare home" className="brand sidebar-brand" href="/">
        <span className="brand-mark"><HeartPulse aria-hidden="true" size={19} /></span>
        <span className="brand-name">BioCare</span>
      </Link>
      <p className="sidebar-section-label">General</p>
      <NavigationLinks items={generalItems} label="Main navigation" />
      <p className="sidebar-section-label">Account</p>
      <NavigationLinks items={accountItems} label="Account navigation" />
      {nextAppointment && (
        <Link className="sidebar-next-visit" href={`/appointments/${nextAppointment.id}`}>
          <span className="sidebar-next-visit-label">Next visit</span>
          <strong>{nextAppointment.date.replace(/,\s*\d{4}$/, "")}</strong>
          <span className="sidebar-next-visit-time"><Clock3 aria-hidden="true" size={14} />{nextAppointment.time}</span>
          <span className="sidebar-next-visit-clinic">{nextAppointment.clinic}</span>
          <span className="sidebar-next-visit-action">View visit <ArrowRight aria-hidden="true" size={15} /></span>
        </Link>
      )}
    </aside>
  );
}

export function DesktopUtilityBar({ userMenu }: { userMenu: ReactNode }) {
  return (
    <header aria-label="Portal utilities" className="desktop-utility-bar">
      <PortalSearchBar />
      <div className="utility-bar-actions">
        <button aria-label="Notifications" className="icon-button" type="button"><Bell aria-hidden="true" size={18} /></button>
        <ThemeToggle />
        {userMenu}
      </div>
    </header>
  );
}

export function MobileBottomNav() {
  return <div className="mobile-nav-wrap"><NavigationLinks compact items={mobileItems} label="Main navigation" /></div>;
}

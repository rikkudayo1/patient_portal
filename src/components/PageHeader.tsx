import Link from "next/link";
import { Bell, ChevronLeft, HeartPulse } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { PortalSearchSheetButton } from "@/components/PortalSearch";

type PageHeaderProps = {
  title?: string;
  /** Use "p" when the page has its own h1 below. */
  titleAs?: "h1" | "p";
  backHref?: string;
  showNotification?: boolean;
  showBrand?: boolean;
};

/**
 * Phone: a sticky bar with back/brand, title, search and theme toggle.
 * Tablet and desktop: only the back link for nested pages (the top utility bar covers the rest).
 */
export default function PageHeader({ title, titleAs: Title = "h1", backHref, showNotification = false, showBrand = false }: PageHeaderProps) {
  const classes = ["page-header", backHref && "page-header-with-back", backHref === "/" && "page-header-top-level"].filter(Boolean).join(" ");
  return (
    <header className={classes}>
      <div className="header-leading">
        {backHref ? (
          <Link aria-label="Go back" className="header-back" href={backHref}><ChevronLeft size={20} /></Link>
        ) : showBrand ? (
          <Link aria-label="BioCare home" className="mobile-brand" href="/">
            <span className="brand-mark"><HeartPulse aria-hidden="true" size={18} /></span>
            <span>BioCare</span>
          </Link>
        ) : <span aria-hidden="true" className="header-leading-empty" />}
      </div>
      {title && <Title className="page-header-title">{title}</Title>}
      <div className="header-actions">
        <PortalSearchSheetButton />
        {showNotification && <button aria-label="Notifications" className="icon-button" type="button"><Bell size={18} /></button>}
        <ThemeToggle />
      </div>
    </header>
  );
}

import Link from "next/link";
import { Bell, ChevronLeft, HeartPulse } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

type PageHeaderProps = {
  title?: string;
  backHref?: string;
  showNotification?: boolean;
  showBrand?: boolean;
};

export default function PageHeader({ title, backHref, showNotification = false, showBrand = false }: PageHeaderProps) {
  return (
    <header className={`page-header${backHref ? " page-header-with-back" : ""}`}>
      <div className="header-leading">
        {backHref ? (
          <Link aria-label="Go back" className="header-back" href={backHref}><ChevronLeft size={22} /></Link>
        ) : showBrand ? (
          <Link aria-label="BioCare home" className="mobile-brand" href="/">
            <span className="brand-mark"><HeartPulse aria-hidden="true" size={19} /></span>
            <span>BioCare</span>
          </Link>
        ) : <span aria-hidden="true" className="header-leading-empty" />}
      </div>
      {title && <h1>{title}</h1>}
      <div className="header-actions">
        {showNotification && <button aria-label="Notifications" className="icon-button" type="button"><Bell size={19} /></button>}
        <ThemeToggle />
      </div>
    </header>
  );
}

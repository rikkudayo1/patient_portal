import type { ReactNode } from "react";
import { CalendarDays, FileCheck2, HeartPulse, ShieldCheck } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const highlights = [
  { Icon: FileCheck2, text: "ECG results explained in plain words, after your doctor reviews them" },
  { Icon: CalendarDays, text: "Upcoming visits and your visit history in one place" },
  { Icon: ShieldCheck, text: "Linked to your clinic record by your Thai ID" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel">
        <span className="brand auth-brand-light"><span className="brand-mark"><HeartPulse aria-hidden="true" size={20} /></span><span>BioCare</span></span>
        <div className="auth-brand-copy">
          <h2>Your heart health, in one place.</h2>
          <ul>
            {highlights.map(({ Icon, text }) => <li key={text}><span aria-hidden="true"><Icon size={17} /></span>{text}</li>)}
          </ul>
        </div>
        <HeartPulse aria-hidden="true" className="auth-brand-art" size={220} strokeWidth={0.8} />
      </aside>
      <div className="auth-column">
        <header className="auth-header">
          <span className="brand auth-brand-mobile"><span className="brand-mark"><HeartPulse aria-hidden="true" size={20} /></span><span>BioCare</span></span>
          <ThemeToggle />
        </header>
        <main className="auth-main">{children}</main>
        <p className="auth-footnote">Your results are shared by your care team after a doctor reviews them.</p>
      </div>
    </div>
  );
}

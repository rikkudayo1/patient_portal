import type { ReactNode } from "react";
import ThemeToggle from "@/components/ThemeToggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <div aria-hidden="true" className="auth-bg"><span className="auth-blob auth-blob-1" /><span className="auth-blob auth-blob-2" /></div>
      <header className="auth-topbar"><ThemeToggle /></header>
      <main className="auth-main">{children}</main>
    </div>
  );
}

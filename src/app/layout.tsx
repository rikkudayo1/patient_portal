import type { Metadata } from "next";
import Script from "next/script";
import { DesktopSidebar, DesktopUtilityBar, MobileBottomNav } from "@/components/PortalNavigation";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Patient Portal",
  description: "Your health, appointments, and results in one place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <Script id="restore-theme" strategy="beforeInteractive">
          {`try { if (localStorage.getItem("patient-portal-theme") === "dark") document.documentElement.classList.add("dark"); } catch {}`}
        </Script>
        <MotionProvider>
          <div className="portal-shell">
            <DesktopUtilityBar />
            <div className="portal-layout">
              <DesktopSidebar />
              <div className="portal-main">
                <main className="portal-content">{children}</main>
              </div>
              <MobileBottomNav />
            </div>
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}

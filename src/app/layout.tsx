import type { Metadata } from "next";
import Script from "next/script";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Patient Portal", template: "%s · Patient Portal" },
  description: "Your health, appointments, and results in one place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full">
        <Script id="restore-theme" strategy="beforeInteractive">
          {`try { if (localStorage.getItem("patient-portal-theme") === "dark") document.documentElement.classList.add("dark"); } catch {}`}
        </Script>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

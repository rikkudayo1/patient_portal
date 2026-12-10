"use client";

import { SunMoon } from "lucide-react";

const STORAGE_KEY = "patient-portal-theme";

export default function ThemeToggle() {
  function toggleTheme() {
    const nextIsDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextIsDark);

    try {
      window.localStorage.setItem(STORAGE_KEY, nextIsDark ? "dark" : "light");
    } catch {
      // Keep the theme toggle functional when storage is unavailable.
    }
  }

  return (
    <button
      aria-label="Toggle light and dark theme"
      className="theme-toggle"
      onClick={toggleTheme}
      title="Toggle light and dark theme"
      type="button"
    >
      <SunMoon aria-hidden="true" size={18} />
    </button>
  );
}

"use client";

import { useEffect } from "react";

/** Opens the <details> element the URL hash points to, so links to a folded section show its content. */
export default function OpenDetailsOnHash() {
  useEffect(() => {
    function openTarget() {
      const target = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);
  return null;
}

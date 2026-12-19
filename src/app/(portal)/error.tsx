"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";

/** Shown inside the portal shell when a page fails to load, so navigation still works. */
export default function PortalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <section className="dash-card portal-error" role="alert">
      <span aria-hidden="true" className="portal-error-icon"><TriangleAlert size={24} /></span>
      <h1>This page didn’t load</h1>
      <p>Something went wrong on our side. Try again in a moment. If it keeps happening, contact your clinic.</p>
      <button className="primary-button" onClick={() => retry()} type="button"><RefreshCw aria-hidden="true" size={16} /> Try again</button>
    </section>
  );
}

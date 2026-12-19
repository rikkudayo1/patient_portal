import { connection } from "next/server";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { clinicToday, splitAppointments } from "@/lib/portal-data";

/** Sidebar card. Rendered per request, so a visit drops off once its day has passed. */
export default async function NextVisitCard() {
  await connection();
  const [next] = splitAppointments(clinicToday()).upcoming;
  if (!next) return null;

  return (
    <Link className="sidebar-next-visit" href={`/appointments/${next.id}`}>
      <span className="sidebar-next-visit-label">Next visit</span>
      <strong>{next.date.replace(/,\s*\d{4}$/, "")}</strong>
      <span className="sidebar-next-visit-time"><Clock3 aria-hidden="true" size={14} />{next.time}</span>
      <span className="sidebar-next-visit-clinic">{next.clinic}</span>
      <span className="sidebar-next-visit-action">View visit <ArrowRight aria-hidden="true" size={15} /></span>
    </Link>
  );
}

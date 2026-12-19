"use server";

import { appointments, clinicToday, formatResultDate } from "@/lib/portal-data";
import { getMyResults } from "@/lib/patient-data";
import { resultStatusDisplay } from "@/lib/result-status";

export type SearchHit = {
  type: "result" | "appointment";
  id: string;
  title: string;
  subtitle: string;
  href: string;
};

const MAX_HITS = 8;

/** Searches the signed-in patient's results (from the session) and their appointments. */
export async function searchPortalAction(query: string): Promise<SearchHit[]> {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean).slice(0, 6);
  if (terms.length === 0 || query.length > 100) return [];

  const matches = (fields: string[]) => {
    const haystack = fields.join(" ").toLowerCase();
    return terms.every((term) => haystack.includes(term));
  };

  const results = await getMyResults();
  const resultHits: SearchHit[] = results
    .filter((result) => matches([result.title, result.type === "ecg" ? "ecg heart" : "lab blood", formatResultDate(result.date), resultStatusDisplay[result.status].label]))
    .map((result) => ({
      type: "result",
      id: result.id,
      title: result.title,
      subtitle: `${formatResultDate(result.date)} · ${resultStatusDisplay[result.status].label}`,
      href: `/results/${result.id}`,
    }));

  const today = clinicToday();
  const appointmentHits: SearchHit[] = appointments
    .filter((appointment) => matches([appointment.clinic, appointment.clinician, appointment.kind, appointment.date, appointment.location, appointment.dateISO >= today ? "Upcoming" : "Past"]))
    .map((appointment) => ({
      type: "appointment",
      id: appointment.id,
      title: appointment.kind,
      subtitle: `${appointment.date} · ${appointment.clinic}`,
      href: `/appointments/${appointment.id}`,
    }));

  return [...resultHits, ...appointmentHits].slice(0, MAX_HITS);
}

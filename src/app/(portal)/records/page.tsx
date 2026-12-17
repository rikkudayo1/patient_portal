import { Suspense } from "react";
import { FolderClock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CardSkeleton from "@/components/CardSkeleton";
import PageBanner from "@/components/PageBanner";
import RecordsBrowser, { type RecordEntry } from "@/components/RecordsBrowser";
import { appointments, type Appointment } from "@/lib/portal-data";
import { getMyResults } from "@/lib/patient-data";

const pastAppointments = appointments.filter((appointment) => appointment.status === "Past");

export default function MedicalRecordsPage() {
  return (
    <div className="page-stack">
      <PageHeader backHref="/" title="Medical Records" />
      <PageBanner eyebrow="Your health history" Icon={FolderClock} text="Past visits and test reports in one timeline, grouped by month." title="Medical records" tone="amber" />
      <Suspense fallback={<CardSkeleton count={3} />}><RecordTimeline /></Suspense>
    </div>
  );
}

async function RecordTimeline() {
  const results = await getMyResults();
  const visitIds = new Set(pastAppointments.map((appointment) => appointment.id));

  // Reports linked to a past visit sit under that visit; the rest stand alone.
  const entries: RecordEntry[] = [
    ...pastAppointments.map((appointment) => ({
      kind: "visit" as const,
      date: appointment.dateISO,
      appointment,
      results: results.filter((result) => result.appointmentId === appointment.id),
    })),
    ...results
      .filter((result) => !result.appointmentId || !visitIds.has(result.appointmentId))
      .map((result) => ({ kind: "result" as const, date: result.date, result })),
  ].sort((left, right) => right.date.localeCompare(left.date));

  const lastVisit = pastAppointments.reduce<Appointment | undefined>((latest, a) => (!latest || a.dateISO > latest.dateISO ? a : latest), undefined);
  return <RecordsBrowser entries={entries} lastVisit={lastVisit} results={results} todayISO={new Date().toISOString().slice(0, 10)} visitCount={pastAppointments.length} />;
}

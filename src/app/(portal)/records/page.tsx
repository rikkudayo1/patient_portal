import { Suspense } from "react";
import type { Metadata } from "next";
import { FolderClock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CardSkeleton from "@/components/CardSkeleton";
import PageBanner from "@/components/PageBanner";
import RecordsBrowser, { type RecordEntry } from "@/components/RecordsBrowser";
import { clinicToday, splitAppointments, type MedicalResult } from "@/lib/portal-data";
import { getMyResults } from "@/lib/patient-data";

export const metadata: Metadata = { title: "Medical records" };

export default function MedicalRecordsPage() {
  return (
    <div className="page-stack">
      <PageHeader backHref="/" titleAs="p" title="Medical records" />
      <PageBanner Icon={FolderClock} text="Past visits and test reports in one timeline, grouped by month." title="Medical records" />
      <Suspense fallback={<CardSkeleton count={3} />}><RecordTimeline /></Suspense>
    </div>
  );
}

async function RecordTimeline() {
  const results = await getMyResults();
  const todayISO = clinicToday();
  const { past: pastAppointments } = splitAppointments(todayISO);
  // A report sits under its visit when both fall in the same month. Otherwise it stands alone, so every report is in its own month.
  const visitOf = (result: MedicalResult) => pastAppointments.find((visit) => visit.id === result.appointmentId && visit.dateISO.slice(0, 7) === result.date.slice(0, 7));

  const entries: RecordEntry[] = [
    ...pastAppointments.map((appointment) => ({
      kind: "visit" as const,
      date: appointment.dateISO,
      appointment,
      results: results.filter((result) => visitOf(result) === appointment),
    })),
    ...results
      .filter((result) => !visitOf(result))
      .map((result) => ({ kind: "result" as const, date: result.date, result })),
  ].sort((left, right) => right.date.localeCompare(left.date));

  return <RecordsBrowser entries={entries} results={results} todayISO={todayISO} visitCount={pastAppointments.length} />;
}

import { Suspense } from "react";
import Link from "next/link";
import { Activity, CalendarCheck2, ChevronRight, Clock3, FileText, FlaskConical, History, Stethoscope } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CardSkeleton from "@/components/CardSkeleton";
import MotionReveal from "@/components/MotionReveal";
import ResultStatusPill from "@/components/ResultStatusPill";
import { DateBadge } from "@/components/AppointmentList";
import { ResultRow } from "@/components/ResultsBrowser";
import { appointments, formatResultDate, type Appointment, type MedicalResult } from "@/lib/portal-data";
import { getMyResults } from "@/lib/patient-data";

const pastAppointments = appointments.filter((appointment) => appointment.status === "Past");

type RecordEntry =
  | { kind: "visit"; date: string; appointment: Appointment; results: MedicalResult[] }
  | { kind: "result"; date: string; result: MedicalResult };

export default function MedicalRecordsPage() {
  return (
    <div className="page-stack">
      <PageHeader backHref="/" title="Medical Records" />
      <MotionReveal><div className="page-intro">
        <span className="intro-icon"><FileText aria-hidden="true" size={20} /></span>
        <div><p className="eyebrow">YOUR HEALTH HISTORY</p><h1>Medical records</h1><p>Past visits and test reports in one timeline.</p></div>
      </div></MotionReveal>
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

  const months = new Map<string, RecordEntry[]>();
  for (const entry of entries) months.set(entry.date.slice(0, 7), [...(months.get(entry.date.slice(0, 7)) ?? []), entry]);

  const lastVisit = pastAppointments.reduce<Appointment | undefined>((latest, a) => (!latest || a.dateISO > latest.dateISO ? a : latest), undefined);
  const stats = [
    { label: "Past visits", value: String(pastAppointments.length), Icon: History, tone: "solid" },
    { label: "Test reports", value: String(results.length), Icon: FileText, tone: "mint" },
    { label: "Last visit", value: lastVisit ? formatResultDate(lastVisit.dateISO).replace(/,\s*\d{4}$/, "") : "None yet", Icon: CalendarCheck2, tone: "sky" },
  ];

  return (
    <>
      <div aria-label="Records summary" className="results-stats records-stats" role="group">
        {stats.map(({ label, value, Icon, tone }) => (
          <div className={`results-stat results-stat-${tone}`} key={label}>
            <span aria-hidden="true" className="results-stat-icon"><Icon size={17} /></span>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {entries.length === 0 ? (
        <div className="empty-results"><FileText aria-hidden="true" size={22} /><p>Your visits and test reports will appear here.</p></div>
      ) : (
        <section aria-label="Health timeline" className="records-timeline">
          {[...months].map(([monthKey, items]) => (
            <MotionReveal key={monthKey}>
              <section aria-label={formatMonth(monthKey)} className="appt-month">
                <h3>{formatMonth(monthKey)}</h3>
                <div className="appt-rows">
                  {items.map((entry) => entry.kind === "visit"
                    ? <VisitEntry appointment={entry.appointment} key={entry.appointment.id} results={entry.results} />
                    : <ResultRow key={entry.result.id} result={entry.result} showDate />)}
                </div>
              </section>
            </MotionReveal>
          ))}
        </section>
      )}
    </>
  );
}

function VisitEntry({ appointment, results }: { appointment: Appointment; results: MedicalResult[] }) {
  return (
    <div className="record-visit">
      <Link className="appt-row" href={`/appointments/${appointment.id}`}>
        <DateBadge dateISO={appointment.dateISO} variant="past" />
        <span className="appt-row-copy">
          <strong>{appointment.kind}</strong>
          <span><Clock3 aria-hidden="true" size={13} />{appointment.time} · {appointment.clinic}</span>
          <small><Stethoscope aria-hidden="true" size={12} /> {appointment.clinician} · {appointment.location}</small>
        </span>
        <span className="appt-row-status"><span className="status-pill status-neutral">Visit</span></span>
        <ChevronRight aria-hidden="true" className="appt-row-chevron" size={18} />
      </Link>
      {results.length > 0 && (
        <ul aria-label={`Reports from ${appointment.kind}`} className="record-visit-results">
          {results.map((result) => {
            const Icon = result.type === "ecg" ? Activity : FlaskConical;
            return (
              <li key={result.id}>
                <Link href={`/results/${result.id}`}>
                  <Icon aria-hidden="true" className={`record-result-icon-${result.type}`} size={15} />
                  <span>{result.title}</span>
                  <ResultStatusPill status={result.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function formatMonth(monthKey: string) {
  return new Date(`${monthKey}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

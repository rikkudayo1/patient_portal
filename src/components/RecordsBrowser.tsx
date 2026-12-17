"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, CalendarCheck2, ChevronDown, ChevronRight, Clock3, FileText, FlaskConical, Folder, FolderOpen, History, ListChecks, Stethoscope, X } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";
import ResultStatusPill from "@/components/ResultStatusPill";
import { DateBadge } from "@/components/AppointmentList";
import { FilterMenu, ResultRow, type FilterOption } from "@/components/ResultsBrowser";
import OpenDetailsOnHash from "@/components/OpenDetailsOnHash";
import { formatResultDate, type Appointment, type MedicalResult } from "@/lib/portal-data";

export type RecordEntry =
  | { kind: "visit"; date: string; appointment: Appointment; results: MedicalResult[] }
  | { kind: "result"; date: string; result: MedicalResult };

type RecordFilter = "all" | "visits" | "ecg" | "lab" | "followup";

const filterOptions: FilterOption<RecordFilter>[] = [
  { value: "all", label: "All records", Icon: ListChecks },
  { value: "visits", label: "Visits", Icon: History },
  { value: "ecg", label: "ECG", Icon: Activity },
  { value: "lab", label: "Blood test", Icon: FlaskConical },
  { value: "followup", label: "Needs follow-up", Icon: AlertTriangle },
];

const label = (filter: RecordFilter) => filterOptions.find((option) => option.value === filter)!.label;
const needsFollowUp = (result: MedicalResult) => result.status === "REFERRED" || result.status === "NEEDS_RETAKE";

/** Keeps the entry if it matches the filter. A visit keeps only its matching reports. */
function narrow(entry: RecordEntry, filter: RecordFilter): RecordEntry | null {
  if (filter === "all") return entry;
  if (filter === "visits") return entry.kind === "visit" ? entry : null;
  const matches = (result: MedicalResult) => (filter === "followup" ? needsFollowUp(result) : result.type === filter);
  if (entry.kind === "result") return matches(entry.result) ? entry : null;
  const results = entry.results.filter(matches);
  return results.length > 0 ? { ...entry, results } : null;
}

/** Records overview and month timeline with a record-type filter. */
export default function RecordsBrowser({ entries, results, visitCount, lastVisit, todayISO }: { entries: RecordEntry[]; results: MedicalResult[]; visitCount: number; lastVisit?: Appointment; todayISO: string }) {
  const [filter, setFilter] = useState<RecordFilter>("all");
  const shown = entries.map((entry) => narrow(entry, filter)).filter((entry): entry is RecordEntry => entry !== null);
  const counts = {
    all: visitCount + results.length,
    visits: visitCount,
    ecg: results.filter((result) => result.type === "ecg").length,
    lab: results.filter((result) => result.type === "lab").length,
    followup: results.filter(needsFollowUp).length,
  };
  const months = new Map<string, RecordEntry[]>();
  for (const entry of shown) months.set(entry.date.slice(0, 7), [...(months.get(entry.date.slice(0, 7)) ?? []), entry]);

  const ecgCount = results.filter((result) => result.type === "ecg").length;
  const now = new Date(`${todayISO}T12:00:00`);

  // Last 12 months, oldest first, with how many records each holds.
  const activity = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 11 + index, 1));
    const key = date.toISOString().slice(0, 7);
    return { key, count: months.get(key)?.length ?? 0 };
  });
  const busiest = Math.max(1, ...activity.map((month) => month.count));

  return (
    <>
      <section aria-labelledby="records-overview-heading" className="results-overview records-overview">
        <div className="results-overview-head">
          <div>
            <h2 id="records-overview-heading">Overview</h2>
            <p aria-live="polite" className="results-toolbar-count">
              {entries.length > 0 ? <>Since <strong>{formatMonth(entries[entries.length - 1].date.slice(0, 7))}</strong></> : "No records yet"}
              {filter !== "all" && <> · Showing {label(filter)}</>}
            </p>
          </div>
          <div className="results-toolbar-actions">
            {filter !== "all" && (
              <button className="filter-chip" onClick={() => setFilter("all")} type="button">
                {label(filter)} <X aria-hidden="true" size={14} /><span className="sr-only">, clear filter</span>
              </button>
            )}
            <FilterMenu counts={counts} onChange={setFilter} options={filterOptions} title="Record type" value={filter} />
          </div>
        </div>

        <div className="records-overview-body">
          {lastVisit ? (
            <Link className="records-last-visit" href={`/appointments/${lastVisit.id}`}>
              <DateBadge dateISO={lastVisit.dateISO} variant="hero" />
              <span className="records-last-visit-copy">
                <small>Last visit · {timeAgo(lastVisit.dateISO, now)}</small>
                <strong>{lastVisit.kind}</strong>
                <span>{lastVisit.clinic} · {formatResultDate(lastVisit.dateISO)}</span>
              </span>
              <ChevronRight aria-hidden="true" className="records-last-visit-chevron" size={18} />
            </Link>
          ) : (
            <div className="records-last-visit records-last-visit-empty"><CalendarCheck2 aria-hidden="true" size={22} /><span>No past visits yet</span></div>
          )}

          <dl className="records-counts">
            <div className="records-count records-count-visits">
              <dt><History aria-hidden="true" size={15} /> Past visits</dt>
              <dd>{visitCount}</dd>
            </div>
            <div className="records-count records-count-reports">
              <dt><FileText aria-hidden="true" size={15} /> Test reports</dt>
              <dd>{results.length}<small>{ecgCount} ECG · {results.length - ecgCount} blood</small></dd>
            </div>
          </dl>

          <div className="records-activity">
            <p className="results-types-title">Last 12 months</p>
            <ol aria-label="Records per month" className="records-activity-bars">
              {activity.map(({ key, count }) => {
                const label = `${formatMonth(key)}: ${count} ${count === 1 ? "record" : "records"}`;
                const bar = <span className="records-activity-bar" style={{ height: `${count ? 18 + (count / busiest) * 82 : 6}%` }} />;
                return (
                  <li key={key}>
                    {count > 0 ? <a aria-label={label} href={`#records-${key}`} title={label}>{bar}</a> : <span aria-label={label} role="img" title={label}>{bar}</span>}
                    <small aria-hidden="true">{formatMonth(key).charAt(0)}</small>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {shown.length === 0 ? (
        <div className="empty-results"><FileText aria-hidden="true" size={22} /><p>{filter === "all" ? "Your visits and test reports will appear here." : `No ${label(filter).toLowerCase()} records yet.`}</p></div>
      ) : (
        <section aria-label="Health timeline" className="records-timeline">
          <OpenDetailsOnHash />
          {[...months].map(([monthKey, items], index) => {
            const visits = items.filter((entry) => entry.kind === "visit").length;
            const reports = items.reduce((total, entry) => total + (entry.kind === "visit" ? entry.results.length : 1), 0);
            return (
              <MotionReveal key={`${filter}-${monthKey}`}>
                <details className="record-month" id={`records-${monthKey}`} open={index < 2}>
                  <summary>
                    <span aria-hidden="true" className="record-month-icon"><Folder className="record-month-closed" size={18} /><FolderOpen className="record-month-open" size={18} /></span>
                    <span className="record-month-title">
                      <strong>{formatMonth(monthKey)}</strong>
                      <small>{[visits && `${visits} ${visits === 1 ? "visit" : "visits"}`, reports && `${reports} ${reports === 1 ? "report" : "reports"}`].filter(Boolean).join(" · ")}</small>
                    </span>
                    <ChevronDown aria-hidden="true" className="record-month-chevron" size={18} />
                  </summary>
                  <div className="appt-rows">
                    {items.map((entry) => entry.kind === "visit"
                      ? <VisitEntry appointment={entry.appointment} key={entry.appointment.id} results={entry.results} />
                      : <ResultRow key={entry.result.id} result={entry.result} showDate />)}
                  </div>
                </details>
              </MotionReveal>
            );
          })}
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

function timeAgo(dateISO: string, now: Date) {
  const days = Math.round((now.getTime() - new Date(`${dateISO}T12:00:00`).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.round(days / 7)} weeks ago`;
  return `${Math.round(days / 30)} months ago`;
}

"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Activity, AlertTriangle, ChevronDown, ChevronRight, Clock3, FileText, FlaskConical, Folder, FolderOpen, History, ListChecks, Stethoscope, X } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";
import ResultStatusPill from "@/components/ResultStatusPill";
import { DateBadge } from "@/components/AppointmentList";
import { FilterMenu, NextStep, ResultRow, type FilterOption } from "@/components/ResultsBrowser";
import OpenDetailsOnHash from "@/components/OpenDetailsOnHash";
import { formatResultDate, type Appointment, type MedicalResult } from "@/lib/portal-data";
import { isReleased, needsFollowUp } from "@/lib/result-status";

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

/** Keeps the entry if it matches the filter. A visit keeps only its matching reports. */
function narrow(entry: RecordEntry, filter: RecordFilter): RecordEntry | null {
  if (filter === "all") return entry;
  if (filter === "visits") return entry.kind === "visit" ? entry : null;
  const matches = (result: MedicalResult) => (filter === "followup" ? needsFollowUp(result.status) : result.type === filter);
  if (entry.kind === "result") return matches(entry.result) ? entry : null;
  const results = entry.results.filter(matches);
  return results.length > 0 ? { ...entry, results } : null;
}

/** "1 visit, 2 reports", counting the reports under each visit. */
function describe(entries: RecordEntry[]) {
  const visits = entries.filter((entry) => entry.kind === "visit").length;
  const reports = entries.reduce((total, entry) => total + (entry.kind === "visit" ? entry.results.length : 1), 0);
  const text = [visits && plural(visits, "visit"), reports && plural(reports, "report")].filter(Boolean).join(", ");
  return { visits, reports, total: visits + reports, text: text || "no records" };
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** Records summary and month timeline with a record-type filter. The filter lives in the address, so it survives a reload. */
export default function RecordsBrowser({ entries, results, visitCount, todayISO }: { entries: RecordEntry[]; results: MedicalResult[]; visitCount: number; todayISO: string }) {
  const param = useSearchParams().get("show");
  const filter = filterOptions.find((option) => option.value === param)?.value ?? "all";
  const setFilter = (next: RecordFilter) => window.history.replaceState(null, "", next === "all" ? window.location.pathname : `?show=${next}`);
  // Folders the patient opened or closed. The rest follow the default: newest two open.
  const [folders, setFolders] = useState<Record<string, boolean>>({});
  const setFolder = (monthKey: string, open: boolean) => setFolders((current) => ({ ...current, [monthKey]: open }));
  const shown = entries.map((entry) => narrow(entry, filter)).filter((entry): entry is RecordEntry => entry !== null);
  const totals = describe(shown);
  const ecgCount = results.filter((result) => result.type === "ecg").length;
  const counts = {
    all: visitCount + results.length,
    visits: visitCount,
    ecg: ecgCount,
    lab: results.length - ecgCount,
    followup: results.filter((result) => needsFollowUp(result.status)).length,
  };
  const months = new Map<string, RecordEntry[]>();
  for (const entry of shown) months.set(entry.date.slice(0, 7), [...(months.get(entry.date.slice(0, 7)) ?? []), entry]);

  const [year, month] = todayISO.split("-").map(Number);

  // Last 12 months, oldest first, with how many records each holds.
  const activity = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 12 + index, 1));
    const key = date.toISOString().slice(0, 7);
    return { key, ...describe(months.get(key) ?? []) };
  });
  const busiest = Math.max(1, ...activity.map(({ total }) => total));

  return (
    <>
      {entries.length > 0 && (
        <section aria-label="Summary" className="records-overview">
          <div className="records-totals">
            <p className="records-total-visits"><strong>{totals.visits}</strong> <span className="records-total-label">past {totals.visits === 1 ? "visit" : "visits"}</span></p>
            <p className="records-total-reports"><strong>{totals.reports}</strong> <span className="records-total-label">test {totals.reports === 1 ? "report" : "reports"}</span></p>
            <small>Since {formatMonth(entries[entries.length - 1].date.slice(0, 7))}</small>
          </div>
          <div className="records-activity">
            <p id="records-activity-label">Last 12 months</p>
            <span className="records-activity-hint">Select a month to open it below</span>
            <ol aria-labelledby="records-activity-label" className="records-activity-bars">
              {activity.map(({ key, visits, reports, total, text }) => {
                const name = `${formatMonth(key)}: ${text}`;
                const content = (
                  <>
                    <span className="records-activity-track">
                      {total > 0 && <span aria-hidden="true" className="records-activity-count">{total}</span>}
                      <span className="records-activity-bar" style={{ "--bar": `${(total / busiest) * 100}%` } as CSSProperties}>
                        {reports > 0 && <span className="records-activity-reports" style={{ flexGrow: reports }} />}
                        {visits > 0 && <span className="records-activity-visits" style={{ flexGrow: visits }} />}
                      </span>
                    </span>
                    <small aria-hidden="true">{formatMonth(key).charAt(0)}<span>{formatMonth(key).slice(1, 3)}</span></small>
                  </>
                );
                return (
                  <li key={key}>
                    {total > 0 ? <a aria-label={name} href={`#records-${key}`} onClick={() => setFolder(key, true)} title={name}>{content}</a> : <span aria-label={name} role="img" title={name}>{content}</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      <section aria-labelledby="records-timeline-heading" className="records-timeline">
        <div className="records-timeline-head">
          <div>
            <h2 id="records-timeline-heading">Timeline</h2>
            <p aria-live="polite">{filter === "all" ? "All records" : label(filter)}: {totals.text}</p>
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

        {shown.length === 0 ? (
          <div className="empty-results"><FileText aria-hidden="true" size={22} /><p>{filter === "all" ? "Your visits and test reports will appear here." : `No ${label(filter).toLowerCase()} records yet.`}</p></div>
        ) : (
          <>
            <OpenDetailsOnHash />
            {[...months].map(([monthKey, items], index) => {
              const open = folders[monthKey] ?? index < 2;
              return (
              <MotionReveal key={monthKey}>
                <details className="record-month" id={`records-${monthKey}`} onToggle={(event) => { if (event.currentTarget.open !== open) setFolder(monthKey, event.currentTarget.open); }} open={open}>
                  <summary>
                    <span aria-hidden="true" className="record-month-icon"><Folder className="record-month-closed" size={18} /><FolderOpen className="record-month-open" size={18} /></span>
                    <span className="record-month-title">
                      <h3>{formatMonth(monthKey)}</h3>
                      <small>{describe(items).text}</small>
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
          </>
        )}
      </section>
    </>
  );
}

function VisitEntry({ appointment, results }: { appointment: Appointment; results: MedicalResult[] }) {
  return (
    <div className="record-visit">
      <Link className="appt-row" href={`/appointments/${appointment.id}`}>
        <DateBadge dateISO={appointment.dateISO} variant="upcoming" />
        <span className="appt-row-copy">
          <strong>{appointment.kind}</strong>
          <span className="sr-only">{appointment.date}</span>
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
            const content = (
              <>
                <Icon aria-hidden="true" className="record-result-icon" size={17} />
                <span className="record-result-copy"><strong>{result.title}, {formatResultDate(result.date)}</strong><span>{result.summary}</span><NextStep result={result} /></span>
                <ResultStatusPill status={result.status} />
              </>
            );
            return (
              <li key={result.id}>
                {isReleased(result.status) ? <Link className="record-result" href={`/results/${result.id}`}>{content}</Link> : <div className="record-result">{content}</div>}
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

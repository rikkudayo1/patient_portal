"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, CalendarClock, CalendarDays, ChevronRight, Clock3, History, MapPin, NotebookPen, Stethoscope } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";
import MiniCalendar, { countVisitsByDate, formatCalendarDate as formatDate, toDateISO } from "@/components/MiniCalendar";
import { appointments, groupAppointmentsByMonth, sortAppointmentsByDate, type Appointment, type AppointmentStatus } from "@/lib/portal-data";

const tabs: Array<{ value: AppointmentStatus; Icon: typeof CalendarClock }> = [
  { value: "Upcoming", Icon: CalendarClock },
  { value: "Past", Icon: History },
];

export default function AppointmentList() {
  const [tab, setTab] = useState<AppointmentStatus>("Upcoming");
  const [todayISO, setTodayISO] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // "Today" comes from the browser after mount, so server and client markup match.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const today = toDateISO(new Date());
      setTodayISO(today);
      setSelectedDate(today);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const upcoming = useMemo(() => sortAppointmentsByDate(appointments.filter((a) => a.status === "Upcoming")), []);
  const past = useMemo(() => sortAppointmentsByDate(appointments.filter((a) => a.status === "Past"), "descending"), []);
  const visitCounts = useMemo(() => countVisitsByDate(upcoming), [upcoming]);
  const [next, ...later] = upcoming;
  const counts = { Upcoming: upcoming.length, Past: past.length };

  return (
    <>
      <div aria-label="Appointment views" className="appt-tabs" role="tablist">
        {tabs.map(({ value, Icon }) => (
          <button aria-selected={tab === value} className={tab === value ? "appt-tab appt-tab-active" : "appt-tab"} key={value} onClick={() => setTab(value)} role="tab" type="button">
            <Icon aria-hidden="true" size={16} /> {value}
            <span className="appt-tab-count">{counts[value]}</span>
          </button>
        ))}
      </div>

      {tab === "Upcoming" ? (
        <div className="appt-layout" role="tabpanel">
          <div className="appt-main">
            {next ? (
              <MotionReveal><NextVisitHero appointment={next} todayISO={todayISO} /></MotionReveal>
            ) : (
              <EmptyAppointments message="You don’t have any upcoming appointments." />
            )}

            {later.length > 0 && (
              <MotionReveal delay={0.05}>
                <section aria-labelledby="schedule-heading" className="appt-section">
                  <div className="section-heading"><h2 id="schedule-heading">Coming up</h2><span className="appt-section-note">{later.length} more {later.length === 1 ? "visit" : "visits"}</span></div>
                  <AgendaRows items={later} todayISO={todayISO} />
                </section>
              </MotionReveal>
            )}
          </div>

          <aside aria-label="Calendar" className="appt-side">
            <MotionReveal delay={0.08}>
              <MiniCalendar onSelectDate={setSelectedDate} selectedDate={selectedDate} visitCounts={visitCounts} />
            </MotionReveal>
            <MotionReveal delay={0.1}>
              <SelectedDay appointments={selectedDate ? upcoming.filter((a) => a.dateISO === selectedDate) : []} date={selectedDate} />
            </MotionReveal>
          </aside>
        </div>
      ) : (
        <div className="appt-past" role="tabpanel">
          {past.length > 0 ? groupAppointmentsByMonth(past).map(({ month, items }) => (
            <MotionReveal key={month}>
              <section aria-label={month} className="appt-month">
                <h3>{month}</h3>
                <AgendaRows items={items} todayISO={todayISO} />
              </section>
            </MotionReveal>
          )) : <EmptyAppointments message="There are no past appointments yet." />}
        </div>
      )}
    </>
  );
}

function NextVisitHero({ appointment, todayISO }: { appointment: Appointment; todayISO: string | null }) {
  const countdown = todayISO ? describeCountdown(todayISO, appointment.dateISO) : null;
  return (
    <article aria-labelledby="next-visit-title" className="appt-hero">
      <DateBadge dateISO={appointment.dateISO} variant="hero" />
      <div className="appt-hero-body">
        <div className="appt-hero-top">
          <p className="eyebrow">NEXT VISIT</p>
          {countdown && <span className="appt-countdown">{countdown}</span>}
        </div>
        <h2 id="next-visit-title">{appointment.kind}</h2>
        <p className="appt-hero-time"><Clock3 aria-hidden="true" size={16} /> {appointment.time} – {appointment.endTime}</p>
        <ul className="appt-hero-meta">
          <li><Stethoscope aria-hidden="true" size={15} />{appointment.clinician}</li>
          <li><CalendarCheck2 aria-hidden="true" size={15} />{appointment.clinic}</li>
          <li><MapPin aria-hidden="true" size={15} />{appointment.location}</li>
        </ul>
        {appointment.notes && <p className="appt-hero-note"><NotebookPen aria-hidden="true" size={15} />{appointment.notes}</p>}
        <Link className="appt-hero-action" href={`/appointments/${appointment.id}`}>View details <ArrowRight aria-hidden="true" size={16} /></Link>
      </div>
    </article>
  );
}

function AgendaRows({ items, todayISO }: { items: Appointment[]; todayISO: string | null }) {
  return (
    <MotionGroup className="appt-rows" stagger={0.04}>
      {items.map((appointment) => {
        const countdown = appointment.status === "Upcoming" && todayISO ? describeCountdown(todayISO, appointment.dateISO) : null;
        return (
          <MotionItem className="motion-list-item" key={appointment.id}>
            <Link className="appt-row" href={`/appointments/${appointment.id}`}>
              <DateBadge dateISO={appointment.dateISO} variant={appointment.status === "Upcoming" ? "upcoming" : "past"} />
              <span className="appt-row-copy">
                <strong>{appointment.kind}</strong>
                <span><Clock3 aria-hidden="true" size={13} />{appointment.time} – {appointment.endTime} · {appointment.clinic}</span>
                <small>{appointment.clinician} · {appointment.location}</small>
              </span>
              <span className="appt-row-status">
                {countdown
                  ? <span className="status-pill status-blue">{countdown}</span>
                  : <span className={appointment.status === "Upcoming" ? "status-pill status-blue" : "status-pill status-neutral"}>{appointment.status === "Past" ? "Completed" : "Upcoming"}</span>}
              </span>
              <ChevronRight aria-hidden="true" className="appt-row-chevron" size={18} />
            </Link>
          </MotionItem>
        );
      })}
    </MotionGroup>
  );
}

function SelectedDay({ appointments: items, date }: { appointments: Appointment[]; date: string | null }) {
  return (
    <section aria-live="polite" className="appt-day">
      <p className="eyebrow">SELECTED DATE</p>
      <h2>{date ? formatDate(date) : "Pick a date"}</h2>
      {items.length > 0 ? items.map((appointment) => (
        <Link className="appt-day-visit" href={`/appointments/${appointment.id}`} key={appointment.id}>
          <span className="appt-day-time">{appointment.time}</span>
          <span className="appt-day-copy"><strong>{appointment.kind}</strong><small>{appointment.clinic}</small></span>
          <ArrowRight aria-hidden="true" size={15} />
        </Link>
      )) : (
        <p className="appt-day-empty"><CalendarDays aria-hidden="true" size={17} />No visits on this date. Dates with a dot have a visit.</p>
      )}
    </section>
  );
}

export function DateBadge({ dateISO, variant }: { dateISO: string; variant: "hero" | "upcoming" | "past" }) {
  const [year, month, day] = dateISO.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  return (
    <span aria-hidden="true" className={`date-badge date-badge-${variant}`}>
      <small>{date.toLocaleDateString("en-US", { weekday: "short" })}</small>
      <strong>{day}</strong>
      <small>{date.toLocaleDateString("en-US", { month: "short" })}</small>
    </span>
  );
}

function EmptyAppointments({ message }: { message: string }) {
  return <div className="appointments-empty"><CalendarDays aria-hidden="true" size={21} /><p>{message}</p></div>;
}

function describeCountdown(todayISO: string, dateISO: string) {
  const days = Math.round((Date.parse(`${dateISO}T00:00:00Z`) - Date.parse(`${todayISO}T00:00:00Z`)) / 86_400_000);
  if (days < 0) return null;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 14) return `In ${days} days`;
  return `In ${Math.round(days / 7)} weeks`;
}

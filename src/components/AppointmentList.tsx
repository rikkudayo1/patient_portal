"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, MapPin } from "lucide-react";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/ui/accordion";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";
import { appointments, groupAppointmentsByMonth, sortAppointmentsByDate, type Appointment, type AppointmentStatus } from "@/lib/portal-data";

const filters: AppointmentStatus[] = ["Upcoming", "Past"];
const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export default function AppointmentList() {
  const [filter, setFilter] = useState<AppointmentStatus>("Upcoming");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [todayISO, setTodayISO] = useState<string | null>(null);
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const today = new Date();
      const todayDateISO = toDateISO(today);
      setTodayISO(todayDateISO);
      setSelectedDate(todayDateISO);
      setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const filteredAppointments = useMemo(() => {
    const matchingAppointments = appointments.filter((appointment) => appointment.status === filter);
    return sortAppointmentsByDate(matchingAppointments, filter === "Upcoming" ? "ascending" : "descending");
  }, [filter]);

  const appointmentsByDate = useMemo(() => {
    const dateCounts = new Map<string, number>();
    for (const appointment of filteredAppointments) {
      dateCounts.set(appointment.dateISO, (dateCounts.get(appointment.dateISO) ?? 0) + 1);
    }
    return dateCounts;
  }, [filteredAppointments]);

  const nextAppointment = filter === "Upcoming" ? filteredAppointments[0] : undefined;
  const selectedDateAppointments = selectedDate
    ? filteredAppointments.filter((appointment) => appointment.dateISO === selectedDate)
    : [];
  const listAppointments = filter === "Upcoming"
    ? filteredAppointments.filter((appointment) => appointment.id !== nextAppointment?.id)
    : filteredAppointments;
  const latestPastAppointment = filter === "Past" ? filteredAppointments[0] : undefined;
  const historyGroups = filter === "Past" ? groupAppointmentsByMonth(listAppointments) : [];
  const monthDays = useMemo(() => visibleMonth ? getMonthCells(visibleMonth) : [], [visibleMonth]);

  function changeFilter(nextFilter: AppointmentStatus) {
    setFilter(nextFilter);
  }

  function changeMonth(amount: number) {
    if (!visibleMonth) return;
    setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1));
  }

  return (
    <>
      <div aria-label="Filter appointments" className="segmented-control" role="tablist">
        {filters.map((option) => (
          <button aria-selected={filter === option} className={filter === option ? "segment segment-active" : "segment"} key={option} onClick={() => changeFilter(option)} role="tab" type="button">{option}</button>
        ))}
      </div>

      {filter === "Upcoming" && (
        <MotionReveal>
        <div className="appointments-top-grid appointments-top-grid-with-panel">
          <section aria-label="Appointment calendar" className="mini-calendar">
            <div className="mini-calendar-header">
              <div><p className="eyebrow">QUICK LOOK</p><h2>{visibleMonth ? formatMonth(visibleMonth) : "Calendar"}</h2></div>
              <div className="calendar-month-controls">
                <button aria-label="Previous month" className="calendar-month-button" disabled={!visibleMonth} onClick={() => changeMonth(-1)} type="button"><ChevronLeft size={18} /></button>
                <button aria-label="Next month" className="calendar-month-button" disabled={!visibleMonth} onClick={() => changeMonth(1)} type="button"><ChevronRight size={18} /></button>
              </div>
            </div>
            {visibleMonth ? (
              <>
                <div aria-hidden="true" className="calendar-weekdays">{weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
                <div aria-label={`${formatMonth(visibleMonth)} dates`} className="calendar-days">
                  {monthDays.map((day, index) => {
                    if (!day) return <span aria-hidden="true" className="calendar-day-placeholder" key={`blank-${index}`} />;

                    const appointmentCount = appointmentsByDate.get(day.dateISO) ?? 0;
                    const isToday = day.dateISO === todayISO;
                    const isSelected = day.dateISO === selectedDate;
                    const dayClasses = ["calendar-day", isToday && "calendar-day-today", isSelected && "calendar-day-selected", appointmentCount > 0 && "calendar-day-has-appointment"].filter(Boolean).join(" ");
                    const spokenDate = formatDate(day.dateISO);
                    const appointmentLabel = appointmentCount === 1 ? "1 appointment" : `${appointmentCount} appointments`;

                    return (
                      <button
                        aria-current={isToday ? "date" : undefined}
                        aria-label={appointmentCount > 0 ? `${spokenDate}, ${appointmentLabel}` : spokenDate}
                        aria-pressed={isSelected}
                        className={dayClasses}
                        key={day.dateISO}
                        onClick={() => setSelectedDate(day.dateISO)}
                        type="button"
                      >
                        <span>{day.day}</span>
                        {appointmentCount > 0 && <span aria-hidden="true" className="calendar-day-dot" />}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div aria-live="polite" className="calendar-loading">Loading calendar…</div>
            )}
            <div className="calendar-legend"><span><i className="calendar-legend-dot" />Upcoming visit</span><span><i className="calendar-legend-today" />Today</span></div>
          </section>

          {selectedDate ? (
            <SelectedDatePanel appointments={selectedDateAppointments} date={selectedDate} />
          ) : (
            <div aria-live="polite" className="selected-date-panel selected-date-loading">Preparing today’s date…</div>
          )}
        </div>
        </MotionReveal>
      )}

      {filter === "Upcoming" ? (
        <MotionReveal delay={0.08}>
        <section aria-label="Upcoming appointments" className={`upcoming-appointments-layout${nextAppointment ? " upcoming-appointments-has-next" : ""}`}>
          {nextAppointment && <div className="section-heading upcoming-next-heading"><h2>Next Appointment</h2></div>}
          <div className="section-heading upcoming-section-heading"><h2>More upcoming</h2></div>
          <div className="upcoming-more-list">
            {listAppointments.length > 0 ? <AppointmentCards items={listAppointments} /> : <EmptyAppointments message={nextAppointment ? "There are no other upcoming appointments." : "There are no upcoming appointments."} />}
          </div>
          {nextAppointment && <NextAppointmentCard appointment={nextAppointment} />}
        </section>
        </MotionReveal>
      ) : (
        <MotionReveal>
        <section aria-label="Past appointment history" className="appointment-history">
          {latestPastAppointment && (
            <section aria-labelledby="latest-visit-heading" className="latest-visit-section">
              <div className="section-heading"><h2 id="latest-visit-heading">Latest Visit</h2></div>
              <AppointmentCards items={[latestPastAppointment]} />
            </section>
          )}
          {historyGroups.length > 0 ? (
            <Accordion className="appointment-month-accordion" multiple>
              {historyGroups.map(({ month, items }) => (
                <AccordionItem aria-label={month} className="appointment-month-group" key={month} value={month}>
                  <AccordionHeader>
                    <AccordionTrigger className="appointment-month-trigger">
                      <span>{month}</span>
                      <span className="appointment-month-count">{items.length} {items.length === 1 ? "visit" : "visits"}</span>
                    </AccordionTrigger>
                  </AccordionHeader>
                  <AccordionPanel className="appointment-month-panel">
                    <div className="appointment-month-panel-content"><AppointmentCards items={items} /></div>
                  </AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          ) : <EmptyAppointments message="There are no past appointments yet." />}
        </section>
        </MotionReveal>
      )}
    </>
  );
}

function NextAppointmentCard({ appointment }: { appointment: Appointment }) {
  return (
    <article aria-label="Next appointment" className="next-visit-card upcoming-next-card">
      <div className="next-visit-heading">
        <div><p className="eyebrow">NEXT VISIT</p><p className="next-visit-date">{appointment.date}</p></div>
        <span aria-hidden="true" className="next-visit-icon"><CalendarDays size={20} /></span>
      </div>
      <h2>{appointment.time}</h2>
      <div className="next-visit-details">
        <h3>{appointment.clinic}</h3>
        <div className="next-visit-meta"><span><Clock3 size={15} />{appointment.clinician}</span><span><MapPin size={15} />{appointment.location}</span></div>
      </div>
      <Link className="next-visit-link" href={`/appointments/${appointment.id}`}>View appointment <ArrowRight size={16} /></Link>
    </article>
  );
}

function SelectedDatePanel({ appointments: items, date }: { appointments: Appointment[]; date: string }) {
  return (
    <section aria-label={`Appointments on ${formatDate(date)}`} aria-live="polite" className="selected-date-panel">
      <div className="selected-date-heading">
        <div><p className="eyebrow">SELECTED DATE</p><h2>{formatDate(date)}</h2></div>
      </div>
      {items.length ? (
        <div className="selected-date-visits">
          {items.map((appointment) => (
            <article className="selected-date-visit" key={appointment.id}>
              <div className="selected-date-visit-info">
                <strong>{appointment.time}</strong>
                <span>{appointment.clinic}</span>
                <small>{appointment.clinician}</small>
              </div>
              <Link aria-label={`View ${appointment.clinic} appointment details`} className="selected-date-visit-link" href={`/appointments/${appointment.id}`}>
                View details <ArrowRight aria-hidden="true" size={15} />
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="selected-date-empty"><CalendarDays aria-hidden="true" size={20} /><p>No upcoming appointments on this date.</p></div>
      )}
    </section>
  );
}

function AppointmentCards({ items }: { items: Appointment[] }) {
  return (
    <MotionGroup ariaLive="polite" className="appointment-list" stagger={0.055}>
      {items.map((appointment) => (
        <MotionItem className="motion-list-item" key={appointment.id}>
        <article className="appointment-card">
          <div className="appointment-card-top"><div className="appointment-date"><CalendarDays size={16} />{appointment.date}</div><span className={appointment.status === "Upcoming" ? "status-pill status-blue" : "status-pill status-neutral"}>{appointment.status}</span></div>
          <h2>{appointment.time}</h2>
          <p className="appointment-kind">{appointment.kind}</p>
          <div className="appointment-meta"><span><Clock3 size={15} />{appointment.clinician}</span><span><MapPin size={15} />{appointment.location}</span></div>
          <Link className="card-action" href={`/appointments/${appointment.id}`}>View details <ArrowRight size={16} /></Link>
        </article>
        </MotionItem>
      ))}
    </MotionGroup>
  );
}

function EmptyAppointments({ message }: { message: string }) {
  return <div className="appointments-empty"><CalendarDays aria-hidden="true" size={21} /><p>{message}</p></div>;
}

function getMonthCells(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const leadingBlanks = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((leadingBlanks + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const day = index - leadingBlanks + 1;
    return day < 1 || day > daysInMonth ? null : { day, dateISO: toDateISO(new Date(year, monthIndex, day)) };
  });
}

function toDateISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatMonth(date: Date) {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function formatDate(dateISO: string) {
  const [year, month, day] = dateISO.split("-").map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

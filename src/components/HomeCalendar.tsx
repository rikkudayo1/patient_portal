"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import MiniCalendar, { countVisitsByDate, formatCalendarDate, toDateISO } from "@/components/MiniCalendar";
import type { Appointment } from "@/lib/portal-data";

/** Dashboard calendar: pick a day to see its visits underneath. */
export default function HomeCalendar({ appointments }: { appointments: Appointment[] }) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const visitCounts = useMemo(() => countVisitsByDate(appointments), [appointments]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setSelectedDate(toDateISO(new Date())), 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const visits = selectedDate ? appointments.filter((appointment) => appointment.dateISO === selectedDate) : [];

  return (
    <div className="home-calendar">
      <MiniCalendar eyebrow="TODAY" onSelectDate={setSelectedDate} selectedDate={selectedDate} visitCounts={visitCounts} />
      {selectedDate && (
        <div aria-live="polite" className="home-calendar-day">
          {visits.length > 0 ? visits.map((visit) => (
            <Link href={`/appointments/${visit.id}`} key={visit.id}>
              <span><strong>{visit.time}</strong> {visit.clinic}</span>
              <ArrowRight aria-hidden="true" size={15} />
            </Link>
          )) : <p>No visits on {formatCalendarDate(selectedDate).replace(/,\s*\d{4}$/, "")}.</p>}
        </div>
      )}
    </div>
  );
}

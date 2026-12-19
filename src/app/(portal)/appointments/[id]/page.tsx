import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Building2, CalendarDays, Clock3, MapPin, Stethoscope } from "lucide-react";
import AppointmentActions from "@/components/AppointmentActions";
import PageHeader from "@/components/PageHeader";
import AppointmentResults from "@/components/AppointmentResults";
import CardSkeleton from "@/components/CardSkeleton";
import { appointments, clinicToday, getAppointment, type Appointment } from "@/lib/portal-data";
import { getMyResults } from "@/lib/patient-data";
import MotionReveal from "@/components/MotionReveal";

export const metadata: Metadata = { title: "Appointment details" };

export function generateStaticParams() { return appointments.map(({ id }) => ({ id })); }

export default function AppointmentDetailPage({ params }: PageProps<"/appointments/[id]">) {
  return (
    <div className="page-stack detail-page">
      <PageHeader backHref="/appointments" title="Appointment Details" />
      <Suspense fallback={<CardSkeleton count={3} />}><AppointmentDetail params={params} /></Suspense>
    </div>
  );
}

async function AppointmentDetail({ params }: Pick<PageProps<"/appointments/[id]">, "params">) {
  const { id } = await params;
  const appointment = getAppointment(id);
  if (!appointment) notFound();
  return (
    <>
      <MotionReveal><section className="clinic-banner"><span className="clinic-icon"><Stethoscope size={34} strokeWidth={1.7} /></span><p className="eyebrow">YOUR VISIT</p><h1>{appointment.clinic}</h1><span className="clinic-kind">{appointment.kind}</span></section></MotionReveal>
      <MotionReveal delay={0.05}><section aria-label="Appointment information" className="detail-info-card">
        <div className="detail-info-row"><span className="detail-info-icon"><CalendarDays size={18} /></span><div><small>Date</small><strong>{appointment.date}</strong></div></div>
        <div className="detail-info-row"><span className="detail-info-icon"><Clock3 size={18} /></span><div><small>Time</small><strong>{appointment.time} – {appointment.endTime}</strong></div></div>
        <div className="detail-info-row"><span className="detail-info-icon"><Stethoscope size={18} /></span><div><small>Clinician</small><strong>{appointment.clinician}</strong></div></div>
        <div className="detail-info-row"><span className="detail-info-icon"><MapPin size={18} /></span><div><small>Location</small><strong>{appointment.location}</strong></div></div>
      </section></MotionReveal>
      <MotionReveal delay={0.1}><section className="notes-card"><span className="notes-heading"><Building2 size={17} /> Appointment notes</span><p>{appointment.notes}</p></section></MotionReveal>
      <MotionReveal delay={0.12}><Suspense fallback={<CardSkeleton />}><VisitFollowUp appointment={appointment} /></Suspense></MotionReveal>
    </>
  );
}

/** Actions before the visit, results after it. */
async function VisitFollowUp({ appointment }: { appointment: Appointment }) {
  await connection();
  if (appointment.dateISO >= clinicToday()) return <AppointmentActions />;
  const results = await getMyResults();
  return <AppointmentResults results={results.filter((result) => result.appointmentId === appointment.id)} />;
}

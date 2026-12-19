import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { CalendarDays } from "lucide-react";
import AppointmentList from "@/components/AppointmentList";
import CardSkeleton from "@/components/CardSkeleton";
import PageHeader from "@/components/PageHeader";
import PageBanner from "@/components/PageBanner";
import { clinicToday } from "@/lib/portal-data";

export const metadata: Metadata = { title: "Appointments" };

export default function AppointmentsPage() {
  return (
    <div className="page-stack">
      <PageHeader backHref="/" titleAs="p" title="My Appointments" />
      <PageBanner Icon={CalendarDays} text="Your next visit, what’s coming up, and the visits you’ve had." title="Appointments" />
      <Suspense fallback={<CardSkeleton count={2} />}><Appointments /></Suspense>
    </div>
  );
}

async function Appointments() {
  await connection();
  return <AppointmentList todayISO={clinicToday()} />;
}

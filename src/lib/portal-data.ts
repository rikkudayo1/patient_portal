import type { ResultStatus } from "@/lib/result-status";

export type AppointmentStatus = "Upcoming" | "Past";

export type Appointment = {
  id: string;
  dateISO: string;
  date: string;
  time: string;
  endTime: string;
  clinic: string;
  clinician: string;
  location: string;
  kind: string;
  notes: string;
};

export type MeasurementRow = {
  label: string;
  unit: string;
  normal: [number, number];
  explainer: string;
  value: number | null;
  inRange: boolean | null;
  unavailableReason?: string;
};

export type EcgDetail = {
  /** False until a doctor has reviewed the report; nothing clinical is shown before that. */
  released: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
  doctorNote?: string;
  recommendedAction?: string;
  rhythm?: string;
  referralDestination?: string;
  /** The visit booked for a referral. */
  referralAppointmentId?: string;
  measurements: MeasurementRow[];
};

export type MedicalResult = {
  id: string;
  appointmentId?: string;
  title: string;
  date: string;
  status: ResultStatus;
  summary: string;
  detail: string;
  type: "ecg" | "lab";
  ecg?: EcgDetail;
};

export const appointments: Appointment[] = [
  {
    id: "cardiology-checkup",
    dateISO: "2026-12-18",
    date: "Friday, December 18, 2026",
    time: "10:30 AM",
    endTime: "11:00 AM",
    clinic: "Cardiology Clinic",
    clinician: "Dr. Somchai J.",
    location: "Building A, Floor 2",
    kind: "Cardiology check-up",
    notes: "Follow up after your ECG test.",
  },
  {
    id: "ecg-follow-up",
    dateISO: "2027-01-08",
    date: "Friday, January 8, 2027",
    time: "2:00 PM",
    endTime: "2:30 PM",
    clinic: "Heart & Wellness Center",
    clinician: "Dr. Anong K.",
    location: "Building B, Floor 1",
    kind: "ECG follow-up",
    notes: "Bring your recent test results.",
  },
  {
    id: "annual-visit",
    dateISO: "2026-10-20",
    date: "Tuesday, October 20, 2026",
    time: "9:00 AM",
    endTime: "9:30 AM",
    clinic: "Primary Care Clinic",
    clinician: "Dr. Mali P.",
    location: "Building A, Floor 1",
    kind: "Annual check-up",
    notes: "Routine annual health review.",
  },
  {
    id: "blood-test-jan",
    dateISO: "2027-01-22",
    date: "Friday, January 22, 2027",
    time: "8:00 AM",
    endTime: "8:20 AM",
    clinic: "Laboratory",
    clinician: "Lab team",
    location: "Building C, Ground floor",
    kind: "Blood test",
    notes: "Fast for 8 hours before your test. Water is fine.",
  },
  {
    id: "ecg-test-nov",
    dateISO: "2026-11-10",
    date: "Tuesday, November 10, 2026",
    time: "8:30 AM",
    endTime: "9:00 AM",
    clinic: "Heart & Wellness Center",
    clinician: "Dr. Somchai J.",
    location: "Building B, Floor 1",
    kind: "ECG test",
    notes: "Resting 12-lead ECG.",
  },
  {
    id: "ecg-test-aug",
    dateISO: "2026-08-20",
    date: "Thursday, August 20, 2026",
    time: "9:00 AM",
    endTime: "9:30 AM",
    clinic: "Heart & Wellness Center",
    clinician: "Dr. Mali P.",
    location: "Building B, Floor 1",
    kind: "Routine ECG",
    notes: "Routine heart check.",
  },
];

export function getAppointment(id: string) {
  return appointments.find((appointment) => appointment.id === id);
}

export function sortAppointmentsByDate(items: Appointment[], direction: "ascending" | "descending" = "ascending") {
  return [...items].sort((left, right) => direction === "ascending"
    ? left.dateISO.localeCompare(right.dateISO)
    : right.dateISO.localeCompare(left.dateISO));
}

/** Today's date at the clinic, whatever timezone the server runs in. */
export function clinicToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" });
}

/** Upcoming visits (today included) soonest first, past visits newest first. */
export function splitAppointments(todayISO: string) {
  return {
    upcoming: sortAppointmentsByDate(appointments.filter((appointment) => appointment.dateISO >= todayISO)),
    past: sortAppointmentsByDate(appointments.filter((appointment) => appointment.dateISO < todayISO), "descending"),
  };
}

export function groupAppointmentsByMonth(items: Appointment[]) {
  const groups = new Map<string, Appointment[]>();

  for (const appointment of sortAppointmentsByDate(items, "descending")) {
    const monthKey = appointment.dateISO.slice(0, 7);
    const group = groups.get(monthKey) ?? [];
    group.push(appointment);
    groups.set(monthKey, group);
  }

  return [...groups.entries()].map(([monthKey, groupedAppointments]) => ({
    month: new Date(`${monthKey}-01T00:00:00Z`).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    items: groupedAppointments,
  }));
}


export function sortResultsNewestFirst(items: MedicalResult[]) {
  return [...items].sort((left, right) => right.date.localeCompare(left.date));
}

export function groupResultsByYear(items: MedicalResult[]) {
  const groups = new Map<string, MedicalResult[]>();

  for (const result of sortResultsNewestFirst(items)) {
    const year = result.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) ?? []), result]);
  }

  return [...groups.entries()].map(([year, groupedResults]) => ({ year, items: groupedResults }));
}

export function formatResultDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

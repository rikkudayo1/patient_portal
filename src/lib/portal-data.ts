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
  status: AppointmentStatus;
  notes: string;
};

export type MedicalResult = {
  id: string;
  appointmentId?: string;
  title: string;
  date: string;
  status: "Completed";
  summary: string;
  detail: string;
  type: "ecg" | "lab";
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
    status: "Upcoming",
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
    status: "Upcoming",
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
    status: "Past",
    notes: "Routine annual health review.",
  },
];

export const results: MedicalResult[] = [
  {
    id: "ecg-report",
    appointmentId: "annual-visit",
    title: "ECG Report",
    date: "2026-12-04",
    status: "Completed",
    summary: "Heart rhythm is within the expected range.",
    detail: "Your ECG has been reviewed by the care team. Please discuss any questions at your next appointment.",
    type: "ecg",
  },
  {
    id: "blood-test",
    appointmentId: "annual-visit",
    title: "Blood Test",
    date: "2026-11-26",
    status: "Completed",
    summary: "Your results are ready to review.",
    detail: "The blood panel is complete and ready for discussion with your clinician.",
    type: "lab",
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

export function getResult(id: string) {
  return results.find((result) => result.id === id);
}

export function sortResultsNewestFirst(items: MedicalResult[] = results) {
  return [...items].sort((left, right) => right.date.localeCompare(left.date));
}

export function groupResultsByMonth(items: MedicalResult[]) {
  const groups = new Map<string, MedicalResult[]>();

  for (const result of sortResultsNewestFirst(items)) {
    const monthKey = result.date.slice(0, 7);
    const group = groups.get(monthKey) ?? [];
    group.push(result);
    groups.set(monthKey, group);
  }

  return [...groups.entries()].map(([monthKey, groupedResults]) => ({
    month: new Date(`${monthKey}-01T00:00:00Z`).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    items: groupedResults,
  }));
}

export function formatResultDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

import type { EcgReport, PatientRecord } from "@/lib/api/types";

/**
 * Mock data for UI development. Everything here is fake.
 *
 * Demo sign-in (already linked to Sarinya's record):
 *   email:    demo@biocare.test
 *   password: BioCare-demo-2026
 *
 * Unclaimed record you can sign up with (Thai ID + birth date):
 *   Thai ID:    3-1005-00678-90-5
 *   Birth date: 1985-09-03
 *
 * A checksum-valid Thai ID with no record (signup should fail): 1-5099-00111-22-6
 */
export const DEMO_ACCOUNT = {
  email: "demo@biocare.test",
  password: "BioCare-demo-2026",
  patientId: "pt-sarinya",
};

export const seedPatients: PatientRecord[] = [
  {
    id: "pt-sarinya",
    name: "Sarinya Chaiyaporn",
    id_card: "1101700123456",
    dob: "1990-04-12",
    gender: "Female",
    blood_type: "O+",
    allergies: "",
  },
  {
    id: "pt-krit",
    name: "Krit Wongsawat",
    id_card: "3100500678905",
    dob: "1985-09-03",
    gender: "Male",
    blood_type: "A+",
    allergies: "Penicillin",
  },
];

export const seedReports: EcgReport[] = [
  {
    id: "ecg-20261215",
    patient_id: "pt-sarinya",
    created_at: "2026-12-15T09:20:00+07:00",
    status: "PENDING_REVIEW",
    notes: null,
    physics_params: {
      ecg_result: {
        measurements: {
          heart_rate_bpm: { value: 78 },
          pr_ms: { value: 160 },
          qrs_ms: { value: 94 },
          qt_ms: { value: 380 },
          qtc_ms: { value: 433 },
          axis_deg: { value: 52 },
        },
        rhythm: { label: "Normal sinus rhythm" },
        screening_summary: {
          summary: "No dominant abnormal pattern detected.",
          recommended_action: "Await clinician review.",
        },
      },
    },
  },
  {
    id: "ecg-20261204",
    patient_id: "pt-sarinya",
    created_at: "2026-12-04T10:05:00+07:00",
    status: "APPROVED",
    notes: "Normal ECG. No changes to your care plan are needed.",
    physics_params: {
      ecg_result: {
        measurements: {
          heart_rate_bpm: { value: 72 },
          pr_ms: { value: 156 },
          qrs_ms: { value: 92 },
          qt_ms: { value: 384 },
          qtc_ms: { value: 412 },
          axis_deg: { value: 45 },
        },
        rhythm: { label: "Normal sinus rhythm" },
        screening_summary: {
          summary: "Your heart rhythm and electrical timings are within the usual range.",
          recommended_action: "No extra steps are needed. Keep your next routine check-up.",
        },
        review: {
          status: "APPROVED",
          reviewed_by: "Dr. Mali P.",
          reviewed_at: "2026-12-05T14:30:00+07:00",
          clinician_notes: "Normal ECG. No changes to your care plan are needed.",
        },
      },
    },
  },
  {
    id: "ecg-20261110",
    patient_id: "pt-sarinya",
    created_at: "2026-11-10T08:45:00+07:00",
    status: "REFERRED",
    notes: "QTc is slightly long. I've referred you to the cardiology clinic to take a closer look.",
    appointment_id: "ecg-test-nov",
    referral_appointment_id: "cardiology-checkup",
    physics_params: {
      ecg_result: {
        measurements: {
          heart_rate_bpm: { value: 64 },
          pr_ms: { value: 170 },
          qrs_ms: { value: 98 },
          qt_ms: { value: 462 },
          qtc_ms: { value: 478 },
          axis_deg: { value: 30 },
        },
        rhythm: { label: "Sinus rhythm" },
        screening_summary: {
          summary: "One of the heart's electrical timings (QTc) was longer than usual.",
          recommended_action: "See a heart specialist. Your appointment has been arranged.",
        },
        review: {
          status: "REFERRED",
          reviewed_by: "Dr. Somchai J.",
          reviewed_at: "2026-11-11T10:15:00+07:00",
          clinician_notes: "QTc is slightly long. I've referred you to the cardiology clinic to take a closer look.",
        },
        referral_destination: "Cardiology Clinic, Building A, Floor 2",
      },
    },
  },
  {
    id: "ecg-20261002",
    patient_id: "pt-sarinya",
    created_at: "2026-10-02T11:30:00+07:00",
    status: "NEEDS_RETAKE",
    notes: "The recording was too noisy to read reliably. Please repeat the ECG at your next visit.",
    physics_params: {
      ecg_result: {
        measurements: {
          heart_rate_bpm: { value: 81 },
          pr_ms: { value: null, reason: "insufficient_beats" },
          qrs_ms: { value: null, reason: "insufficient_beats" },
          qt_ms: { value: null, reason: "insufficient_beats" },
          qtc_ms: { value: null, reason: "insufficient_beats" },
          axis_deg: { value: null, reason: "insufficient_leads" },
        },
        rhythm: { label: null },
        screening_summary: {
          summary: "The recording quality was too low to read every measurement.",
          recommended_action: "Repeat the ECG test.",
        },
        review: {
          status: "NEEDS_RETAKE",
          reviewed_by: "Dr. Anong K.",
          reviewed_at: "2026-10-03T09:00:00+07:00",
          clinician_notes: "The recording was too noisy to read reliably. Please repeat the ECG at your next visit.",
        },
      },
    },
  },
  approvedHistoryReport("ecg-20260820", "2026-08-20T09:10:00+07:00", { hr: 76, pr: 150, qrs: 90, qt: 370, qtc: 418, axis: 40 }, "ecg-test-aug"),
  approvedHistoryReport("ecg-20260612", "2026-06-12T09:40:00+07:00", { hr: 81, pr: 148, qrs: 88, qt: 360, qtc: 420, axis: 42 }),
  {
    id: "ecg-20261120-krit",
    patient_id: "pt-krit",
    created_at: "2026-11-20T13:10:00+07:00",
    status: "APPROVED",
    notes: "Normal ECG.",
    physics_params: {
      ecg_result: {
        measurements: {
          heart_rate_bpm: { value: 68 },
          pr_ms: { value: 150 },
          qrs_ms: { value: 88 },
          qt_ms: { value: 390 },
          qtc_ms: { value: 414 },
          axis_deg: { value: 60 },
        },
        rhythm: { label: "Normal sinus rhythm" },
        screening_summary: {
          summary: "Your heart rhythm and electrical timings are within the usual range.",
          recommended_action: "No extra steps are needed.",
        },
        review: {
          status: "APPROVED",
          reviewed_by: "Dr. Mali P.",
          reviewed_at: "2026-11-21T09:40:00+07:00",
          clinician_notes: "Normal ECG.",
        },
      },
    },
  },
];

/** Lab results are portal-only sample data: the doctor-side backend has no lab module. */
export const seedLabResults = [
  {
    id: "blood-test",
    patientId: "pt-sarinya",
    appointmentId: "annual-visit",
    title: "Blood Test",
    date: "2026-11-26",
    summary: "Your blood test is complete. Your clinician will discuss it with you.",
    detail: "The individual values aren’t shown in the portal.",
  },
];

/** Older routine ECGs, so the dashboard trend chart has history to plot. */
function approvedHistoryReport(
  id: string,
  createdAt: string,
  m: { hr: number; pr: number; qrs: number; qt: number; qtc: number; axis: number },
  appointmentId?: string,
): EcgReport {
  return {
    id,
    patient_id: "pt-sarinya",
    created_at: createdAt,
    status: "APPROVED",
    notes: "Routine ECG within normal limits.",
    appointment_id: appointmentId,
    physics_params: {
      ecg_result: {
        measurements: {
          heart_rate_bpm: { value: m.hr },
          pr_ms: { value: m.pr },
          qrs_ms: { value: m.qrs },
          qt_ms: { value: m.qt },
          qtc_ms: { value: m.qtc },
          axis_deg: { value: m.axis },
        },
        rhythm: { label: "Normal sinus rhythm" },
        screening_summary: {
          summary: "Your heart rhythm and electrical timings are within the usual range.",
          recommended_action: "No extra steps are needed.",
        },
        review: {
          status: "APPROVED",
          reviewed_by: "Dr. Mali P.",
          reviewed_at: createdAt,
          clinician_notes: "Routine ECG within normal limits.",
        },
      },
    },
  };
}

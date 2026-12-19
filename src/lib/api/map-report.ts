import type { EcgReport, EcgResult } from "@/lib/api/types";
import type { EcgDetail, MeasurementRow, MedicalResult } from "@/lib/portal-data";

/**
 * Measurements shown to patients, with the normal ranges the doctor side uses
 * (METRICS in web/src/components/ecg/ClinicalEcgAnalyzer.jsx).
 */
const MEASUREMENTS: Array<Omit<MeasurementRow, "value" | "inRange" | "unavailableReason"> & { key: keyof EcgResult["measurements"] }> = [
  { key: "heart_rate_bpm", label: "Heart rate", unit: "bpm", normal: [60, 100], explainer: "How many times your heart beats per minute." },
  { key: "pr_ms", label: "PR interval", unit: "ms", normal: [120, 200], explainer: "Time for the signal to travel from the upper to the lower chambers." },
  { key: "qrs_ms", label: "QRS duration", unit: "ms", normal: [70, 110], explainer: "Time for the lower chambers to activate." },
  { key: "qt_ms", label: "QT interval", unit: "ms", normal: [320, 440], explainer: "Time for the lower chambers to activate and recover." },
  { key: "qtc_ms", label: "QTc (corrected QT)", unit: "ms", normal: [350, 450], explainer: "QT adjusted for your heart rate." },
  { key: "axis_deg", label: "Heart axis", unit: "°", normal: [-30, 90], explainer: "The overall direction of the heart's electrical activity." },
];

const UNAVAILABLE_TEXT: Record<string, string> = {
  insufficient_beats: "Not enough clear heartbeats to measure",
  insufficient_leads: "Not enough ECG leads to measure",
  window_too_short: "Recording was too short",
};

const PENDING_SUMMARY = "Your doctor is reviewing this report. Details will appear here once it has been reviewed.";

export function mapEcgReport(report: EcgReport): MedicalResult {
  const ecg = report.physics_params.ecg_result;
  const status = ecg.review?.status ?? report.status;
  const released = status !== "PENDING_REVIEW";
  // Measurements from an unreadable or retake-needed recording would mislead, so only show them for signed-off reads.
  const showMeasurements = status === "APPROVED" || status === "REFERRED";

  const detail: EcgDetail = released
    ? {
        released: true,
        reviewedBy: ecg.review?.reviewed_by ?? undefined,
        reviewedAt: ecg.review?.reviewed_at ?? undefined,
        doctorNote: report.notes || ecg.review?.clinician_notes || undefined,
        recommendedAction: ecg.screening_summary?.recommended_action,
        rhythm: showMeasurements ? ecg.rhythm?.label ?? undefined : undefined,
        referralDestination: ecg.referral_destination ?? undefined,
        referralAppointmentId: report.referral_appointment_id,
        measurements: showMeasurements
          ? MEASUREMENTS.map(({ key, ...row }) => {
              const measurement = ecg.measurements[key];
              const value = measurement?.value ?? null;
              return {
                ...row,
                value,
                inRange: value === null ? null : value >= row.normal[0] && value <= row.normal[1],
                unavailableReason: value === null ? UNAVAILABLE_TEXT[measurement?.reason ?? ""] ?? "Not measured" : undefined,
              };
            })
          : [],
      }
    : { released: false, measurements: [] };

  return {
    id: report.id,
    appointmentId: report.appointment_id,
    title: "ECG Report",
    date: report.created_at.slice(0, 10),
    status,
    summary: released ? ecg.screening_summary?.summary ?? "Your doctor has reviewed this report." : PENDING_SUMMARY,
    detail: released ? "" : PENDING_SUMMARY,
    type: "ecg",
    ecg: detail,
  };
}

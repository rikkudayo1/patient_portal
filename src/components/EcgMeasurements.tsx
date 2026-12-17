import type { MeasurementRow } from "@/lib/portal-data";

export default function EcgMeasurements({ measurements }: { measurements: MeasurementRow[] }) {
  return (
    <section aria-labelledby="measurements-heading" className="report-content-card">
      <p className="eyebrow">YOUR MEASUREMENTS</p>
      <h2 id="measurements-heading">ECG measurements</h2>
      <ul className="measurement-grid">
        {measurements.map((row) => (
          <li className={`measurement-tile${row.inRange === false ? " measurement-outside" : ""}`} key={row.label}>
            <div className="measurement-top">
              <span className="measurement-label">{row.label}</span>
              {row.inRange !== null && (
                <span className={`status-pill ${row.inRange ? "status-green" : "status-amber"}`}>{row.inRange ? "In range" : "Outside range"}</span>
              )}
            </div>
            {row.value !== null
              ? <p className="measurement-value">{row.value}<small>{row.unit}</small></p>
              : <p className="measurement-unavailable">{row.unavailableReason}</p>}
            <p className="measurement-range">Usual range {row.normal[0]}–{row.normal[1]} {row.unit}</p>
            <p className="measurement-explainer">{row.explainer}</p>
          </li>
        ))}
      </ul>
      <p className="measurement-footnote">These values come from an automated reading that your doctor has checked. A value outside the usual range isn’t always a problem; your doctor’s note above explains what it means for you.</p>
    </section>
  );
}

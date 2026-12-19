# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anyone registered as a patient at the clinic. There is no single priority group, so screens can't assume age, medical knowledge or technical confidence.

They sign in to see upcoming visits, read test results their doctor has reviewed, and look back at past visits and reports.

## Product Purpose

A patient portal for appointments, test results, medical records and profile details. It is planned as a real clinic product for real patients, not a demo.

## Operating Context

- Doctors review ECG reports in a separate doctor-side app. The portal shows patients the outcome of that review.
- Patients create an account by matching their Thai ID card number and date of birth to an existing clinic record, then choosing an email and password.
- Used on phones, tablets and desktops, in light or dark theme.

## Capabilities and Constraints

Working today, on sample data:

- Home dashboard, Appointments, Results, Records and Profile, plus search across the patient's own results and appointments.
- ECG reports with review status, doctor's note, plain-language summary, next step, rhythm and measurements with usual ranges. Blood test reports.

Constraints:

- **Doctor review first.** Findings never show until a doctor has reviewed the report. Until then the report shows only as "Awaiting review".
- Patients only ever see their own data.
- The backend is an in-memory mock (`src/lib/api/mock.ts`) shaped like the doctor-side API. The real backend is planned to replace it. Accounts made by signup do not persist reliably until then.
- "Book appointment" links to the Appointments page. Online booking does not exist.

Terminology: Reviewed, Referred, Repeat test, Awaiting review, usual range.

Undecided:

- The product name. "BioCare" is used throughout the interface but is not confirmed as final.
- How Thai support will work: default language, how patients switch, and who translates medical text.

## Evidence on Hand

All patients, reports and appointments are sample data in `src/lib/mock/seed.ts` and `src/lib/portal-data.ts`. There are no testimonials, usage figures, clinic photos, certifications or compliance claims. Do not invent them.

## Product Principles

1. The doctor's review comes before anything the portal says about a result.
2. Explain results in plain language, and always show the next step when there is one.
3. Design for every patient, not the most confident one.
4. Show only what the data supports; say clearly when something is not ready yet.

## Accessibility & Inclusion

- WCAG 2.2 AA is required for contrast, keyboard use and screen readers. The current interface has not been audited against it.
- The interface must work in Thai as well as English. Only English exists today. Layouts and type must allow for Thai script and different text lengths.
- Motion follows the reduced-motion preference.

# Changelog

This file records the project changes consolidated from the portal’s implementation history. The project does not currently use release tags.

## Unreleased

### Added

- Responsive portal navigation with desktop sidebar, mobile bottom navigation, and persistent light/dark theme selection.
- Upcoming appointment calendar with today and visit-date indicators, a selected-date panel, and a separate Next Visit card.
- Appointment detail pages with visit information, notes, related test results, and status-aware appointment actions.
- Results overview with latest and earlier reports, report detail pages, and links to related appointments.
- Medical Records page combining past visits and test reports.
- Editable profile details for name, birthdate, blood type, height, and weight, saved in browser storage.
- Shared desktop utility bar for BioCare branding, theme selection, notifications, and profile access.
- Motion-powered section reveals, staggered card entrances, and interaction feedback across portal screens.
- Sign-in and sign-up pages. Sign-up links an account to a clinic patient record by Thai ID card number and date of birth, then creates an email and password login. Sessions use an httpOnly cookie, and `src/proxy.ts` sends signed-out visitors to `/login`.
- Mock API layer (`src/lib/api/`) shaped like the doctor-side backend's patient and ECG report data, with seed data in `src/lib/mock/seed.ts`. It is the one place to swap in real backend calls.
- ECG report details for patients: review status, reviewing doctor and date, doctor's note, plain-language summary, next step and referral destination, rhythm, and heart rate / PR / QRS / QT / QTc / axis with usual ranges. Reports awaiting doctor review show no findings.
- Sign-out in the desktop utility bar and on the Profile page.
- Dashboard-style Home: a heart-trend chart (heart rate, QTc, PR across reviewed ECGs, with the usual range shaded), measurement cards from the latest reviewed ECG (heart rate and QTc placed on their usual range with an in-range or outside-range tag, rhythm, and how long ago the last ECG was), a Next steps checklist, and a right-hand column with a month calendar, upcoming visits and the latest result.
- Search in the top bar (a full-screen sheet on phones) across the signed-in patient's results and their appointments, with keyboard navigation.
- Sidebar card showing the next visit, and a Records link in the sidebar.
- Appointments page redesign: Upcoming/Past tabs with counts, a large Next visit card with a date badge, countdown (Tomorrow, In 3 weeks), clinician, clinic, location and notes, upcoming and past visits as date-badge rows grouped by month, and a side calendar with the selected day's visits.
- More sample appointments (a January blood test and two past ECG visits), with the November and August ECG reports linked to their visits.
- Records page redesign: an Overview card (last visit with how long ago, visit and report counts, and a 12-month activity chart whose bars jump to that month), then one timeline of month folders that fold and unfold. The two newest months start open. Each past visit shows its linked reports as chips; reports without a visit appear as their own dated rows.
- Results page Filter button to show all tests, ECG only, or blood tests only, with a count per type and a removable filter chip.
- Records page Filter button (all records, visits, ECG, blood test, needs follow-up). Visits stay when they have a matching report, showing only those reports; empty months hide and the activity bars follow the filter.
- Login and signup are one split card on a soft blue background, like a welcome screen: a blue half with the BioCare logo, a big greeting ("Welcome back!" / "Hello there!"), contour lines, plus marks, a dot grid and a moving heartbeat line; and a form half with pill-shaped fields that have icons. On phones the blue half sits above the form.
- Home greeting is now a blue welcome banner: today’s date, "Hello, {name}", chips for the next visit (with a countdown) and the latest result’s status, a white Book appointment button, and faint contour lines behind it.
- Appointments, Results and Records open with a colour-coded title banner (blue, green, amber): a solid icon tile, a coloured label, the page title, a short description, and faint contour lines and dots in the same colour.
- Home heart trend chart: pill tabs, the latest value with an in-range tag and the change since the previous ECG, a labelled usual-range band, the newest point labelled, a fuller tooltip, and a Table view listing every reading.
- Two older reviewed ECGs in the demo data, so the trend chart has history.

### Changed

- Sessions are HMAC-signed cookie tokens instead of server memory, so sign-in survives serverless hosts (Vercel) that run several instances. Production needs a `SESSION_SECRET` environment variable.

- Restyled every page in a dashboard look: soft grey-blue background, rounded white cards, solid-blue highlight panels, tinted stat tiles, pill-shaped navigation and round icon buttons. Colors come from shared tokens, so dark mode follows automatically.
- Layout by screen size: phones keep a header plus a floating bottom bar; tablets get an icon-only sidebar and the top bar; desktops (1100px and up) get the full sidebar; wide screens (1320px and up) put the calendar column beside the dashboard.
- Sign-in and sign-up pages use a split layout on larger screens, with a blue brand panel beside the form.
- The appointment calendar is now a shared component used by both Appointments and Home.
- Results page layout: an Overview card with a status ring (reviewed, needs follow-up, awaiting review) and progress bars, test-type buttons (ECG, blood test) that double as quick filters, and the last report date; then a wide latest-result card with key ECG measurements beside it, and earlier reports as compact rows grouped by month.
- Results, records, appointment results, and the home greeting now come from the signed-in patient's own data and stream in behind loading placeholders.
- Result status pills show the review state (Reviewed, Referred, Repeat test, Awaiting review) instead of a fixed "Completed".
- Refined responsive layouts and alignment for appointment, result, and overview cards across mobile, tablet, and desktop sizes.
- Constrained result card widths and added compact summary truncation for long report descriptions.
- Past appointments no longer show upcoming-only actions; their history is organized by month.
- Added a desktop and tablet back button to report details.
- Motion follows the user's reduced-motion preference; route navigation remains immediate.

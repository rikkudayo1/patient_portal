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
- Records page: a short summary with visit and report totals and a 12-month chart whose bars jump to that month (the bars are split into visits and reports, with counts), then a timeline of month folders. The two newest months start open. Each report sits under its visit, with its date, summary, status and any next step, or in its own month when the visit was in another month.
- Results page test-type filter (all, ECG, blood test) with counts. The choice is kept in the page address, so it survives a reload.
- Records page Filter button (all records, visits, ECG, blood test, needs follow-up) at the top of the timeline. The choice is kept in the page address, so it survives a reload. The totals and chart follow the filter, and folders stay as the patient left them.
- Login and signup are one split card on a soft blue background, like a welcome screen: a blue half with the BioCare logo, a big greeting ("Welcome back!" / "Hello there!"), contour lines, plus marks, a dot grid and a moving heartbeat line; and a form half with pill-shaped fields that have icons. On phones the blue half sits above the form.
- Home greeting is now a blue welcome banner: today’s date, "Hello, {name}", chips for the next visit (with a countdown) and the latest result’s status, a white Book appointment button, and faint contour lines behind it.
- Appointments, Results and Records open with a blue title banner: a solid icon tile, the page title, a short description, and faint contour lines and dots in the same colour.
- Home heart trend chart: pill tabs, the latest value with an in-range tag and the change since the previous ECG, a labelled usual-range band, the newest point labelled, a fuller tooltip, and a Table view listing every reading.
- Two older reviewed ECGs in the demo data, so the trend chart has history.

### Changed

- Records is in the phone menu and linked from Profile.
- Upcoming and past visits are worked out from today’s date at the clinic, so a visit stops showing as “Next visit” once its day has passed. Applies to the sidebar, Home, Appointments, Records and search.
- Keyboard focus shows a solid outline on every page, including on the blue buttons.
- Each page has its own browser tab title.
- Blood tests are labelled Completed and no longer counted as doctor-reviewed. Rejected ECG reports count as needing follow-up.
- Secondary text, status pills and the sidebar visit card have stronger contrast (WCAG AA), status text is at least 12px, and header icon buttons are 44px. This applies on every page.
- Pages that fail to load show a message with a Try again button, and the navigation keeps working.
- Sessions are HMAC-signed cookie tokens instead of server memory, so sign-in survives serverless hosts (Vercel) that run several instances. Production needs a `SESSION_SECRET` environment variable.

- Restyled every page in a dashboard look: soft grey-blue background, rounded white cards, solid-blue highlight panels, tinted stat tiles, pill-shaped navigation and round icon buttons. Colors come from shared tokens, so dark mode follows automatically.
- Layout by screen size: phones keep a header plus a floating bottom bar; tablets get an icon-only sidebar and the top bar; desktops (1100px and up) get the full sidebar; wide screens (1320px and up) put the calendar column beside the dashboard.
- Sign-in and sign-up pages use a split layout on larger screens, with a blue brand panel beside the form.
- The appointment calendar is now a shared component used by both Appointments and Home.
- Results page order: reports that need follow-up with the doctor’s note, next step and booked visit, reports still awaiting review, a short status summary with plain-language help, the latest reviewed result, then every report grouped by year.
- Results, records, appointment results, and the home greeting now come from the signed-in patient's own data and stream in behind loading placeholders.
- Result status pills show the review state (Reviewed, Referred, Repeat test, Awaiting review) instead of a fixed "Completed".
- Refined responsive layouts and alignment for appointment, result, and overview cards across mobile, tablet, and desktop sizes.
- Constrained result card widths and added compact summary truncation for long report descriptions.
- Past appointments no longer show upcoming-only actions; their history is organized by month.
- Added a desktop and tablet back button to report details.
- Motion follows the user's reduced-motion preference; route navigation remains immediate.

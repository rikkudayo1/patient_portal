# Changelog

This file records the project changes consolidated from the portal’s implementation history. The project does not currently use release tags.

## Unreleased

### Added

- Responsive portal navigation with desktop sidebar, mobile bottom navigation, and persistent light/dark theme selection.
- Home overview cards for the next appointment and latest test result, four quick links, and a heart-health tip.
- Upcoming appointment calendar with today and visit-date indicators, a selected-date panel, and a separate Next Visit card.
- Past appointment history grouped into independently expandable month accordions, plus a Latest Visit card.
- Appointment detail pages with visit information, notes, related test results, and status-aware appointment actions.
- Results overview with latest and earlier reports, report detail pages, and links to related appointments.
- Medical Records page combining past visits and test reports.
- Editable profile details for name, birthdate, blood type, height, and weight, saved in browser storage.
- Shared desktop utility bar for BioCare branding, theme selection, notifications, and profile access.
- Motion-powered section reveals, staggered card entrances, and interaction feedback across portal screens.

### Changed

- Refined responsive layouts and alignment for appointment, result, and overview cards across mobile, tablet, and desktop sizes.
- Refined the desktop sidebar with a Workspace label, icon tiles, a clearer active state, and a redesigned support card.
- Tuned Home page spacing and removed the empty desktop page-header row.
- Constrained result card widths and added compact summary truncation for long report descriptions.
- Past appointments no longer show upcoming-only actions; their history is organized by month.
- Added a desktop and tablet back button to report details.
- Motion follows the user's reduced-motion preference; route navigation remains immediate.

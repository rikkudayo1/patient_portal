# BioCare Patient Portal

A responsive patient portal for browsing appointments, test results, medical records, and profile details. Patients sign in to see the ECG reports their doctor has reviewed in the doctor-side app. This version runs against an in-memory mock of the doctor-side backend; it doesn't connect to the real backend yet.

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## App sections

| Route | Description |
| --- | --- |
| `/login` | Sign in with email and password |
| `/signup` | Link a clinic patient record (Thai ID + date of birth), then create a login |
| `/` | Dashboard: heart-trend chart, latest ECG tiles, next steps, calendar and upcoming visits |
| `/appointments` | Upcoming calendar, selected-date visits, and past visit history |
| `/appointments/[id]` | Appointment details, notes, results, and available actions |
| `/results` | Latest test result and earlier reports |
| `/results/[id]` | Individual report details and related appointment |
| `/records` | Past visits and test reports in one place |
| `/profile` | Editable personal and health details |

The Upcoming view shows the next visit with a countdown, later visits, and a calendar. The Past view lists earlier visits grouped by month.

## Sign-in and mock data

Every portal page requires a signed-in patient: `src/proxy.ts` redirects signed-out visitors to `/login`. Sessions live in an httpOnly `patient_session` cookie.

The mock backend (`src/lib/api/mock.ts`) keeps accounts, sessions, patient records, and ECG reports in server memory. Restarting the dev server signs everyone out and removes accounts created through sign-up. Seed data is in `src/lib/mock/seed.ts`, including a demo sign-in and an unclaimed record you can sign up with.

Patients only see results from their own record. An ECG report shows no findings until a doctor has reviewed it.

### Connecting the real backend

The doctor-side backend (bioelectric-backend, FastAPI) has clinician login and per-patient report history, but no patient accounts yet. To go live, replace the function bodies in `src/lib/api/mock.ts` with calls to the backend; the header comment there lists the endpoint each one maps to. The backend still needs:

- a patient role, and a sign-up endpoint that matches `id_card` + `dob` to an unclaimed patient record
- a patient-scoped `GET /me/reports` that only returns the caller's own reports

## Data and browser storage

Appointments and default profile details are defined in `src/lib/portal-data.ts` and `src/lib/profile-data.ts`; test reports come from the mock API. Profile edits are saved in this browser’s local storage under `patient-portal-personal-details`. The selected light or dark theme is stored under `patient-portal-theme`.

## Tech stack

- Next.js 16 with the App Router and React 19
- TypeScript
- Tailwind CSS 4 and project styles in `src/app/globals.css`
- shadcn/ui setup with Base UI primitives
- Lucide icons

See [CHANGLOG.md](./CHANGLOG.md) for the implementation history.

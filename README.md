# BioCare Patient Portal

A responsive, frontend-only patient portal for browsing appointments, test results, medical records, and profile details. The app uses sample data and browser storage; it does not connect to a healthcare backend in this version.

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
| `/` | Home overview, quick links, and health tip |
| `/appointments` | Upcoming calendar, selected-date visits, and past visit history |
| `/appointments/[id]` | Appointment details, notes, results, and available actions |
| `/results` | Latest test result and earlier reports |
| `/results/[id]` | Individual report details and related appointment |
| `/records` | Past visits and test reports in one place |
| `/profile` | Editable personal and health details |

The Past appointments view groups visits into collapsible month accordions. Each month can be opened independently.

## Data and browser storage

Appointments, test reports, and default profile details are defined in `src/lib/portal-data.ts` and `src/lib/profile-data.ts`. Profile edits are saved in this browser’s local storage under `patient-portal-personal-details`. The selected light or dark theme is stored under `patient-portal-theme`.

## Tech stack

- Next.js 16 with the App Router and React 19
- TypeScript
- Tailwind CSS 4 and project styles in `src/app/globals.css`
- shadcn/ui setup with Base UI primitives
- Lucide icons

See [CHANGLOG.md](./CHANGLOG.md) for the implementation history.

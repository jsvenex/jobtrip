# JobTrip: Job Application Tracker

JobTrip helps fresh graduates in Malaysia keep track of their job applications: move each one from wishlist to offer, remember interview dates, and compare offers by take-home pay. It is a personal project.

> **Live demo:** https://jsvenex.github.io/jobtrip/
> Add `?demo` to the address to try it with sample data.

## Features

- **Board view:** five columns (Wishlist, Applied, Interview, Offer, Rejected) with drag and drop
- **List view:** sortable columns and inline status changes
- **Search and filters:** one-click filter panel and summary stats
- **Stage details:** interview rounds, prep checklist and Add to Google Calendar; offer salary, allowances, start date, benefits and reply-by countdown
- **Timeline:** every status change, plus your own updates
- **Insights:** application funnel, applications per week and which source works best
- **Take-home pay calculator:** EPF, SOCSO, EIS and PCB estimates, with side-by-side offer comparison
- **Made for Malaysia:** monthly salary in RM, local job portals such as JobStreet, Hiredly, MyFutureJobs and Maukerja, and graduate programmes
- **Account optional:** use it in your browser, or sign in with an email link to sync across devices

## How it works

```text
React app (GitHub Pages)
     │
     ├──► Signed out: jobs are saved in the browser (localStorage)
     │
     └──► Signed in: Supabase email-link sign-in ──► PostgreSQL with Row Level Security
```

- **Row Level Security:** the database policy limits each signed-in user to reading and changing their own jobs ([`supabase/schema.sql`](supabase/schema.sql)).
- **Syncing:** only changed or deleted jobs are sent to the database, and the list is reloaded when you return to the tab.
- **First sign-in:** if the account is empty, jobs already saved in the browser are uploaded to it.

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, plain CSS, native HTML5 drag and drop
- **Backend:** Supabase (PostgreSQL, email-link authentication, Row Level Security)
- **Hosting:** GitHub Pages, deployed by GitHub Actions on every push to `main`

## Project structure

| Path | Contents |
| --- | --- |
| `src/components/` | Board, list, job form, insights, pay calculator and other screens |
| `src/useJobs.ts` | Saving jobs in the browser and syncing them |
| `src/useAuth.ts`, `src/supabase.ts` | Sign-in and Supabase connection |
| `src/payroll.ts` | Take-home pay estimates |
| `supabase/schema.sql` | Database table and security policy |
| `.github/workflows/` | Deployment to GitHub Pages |

## Running it

```bash
npm install
npm run dev
```

Without any settings, the app runs fully in the browser. To turn on sign-in and sync, create a Supabase project, run `supabase/schema.sql` in its SQL editor, then copy `.env.example` to `.env` and add your project URL and anon (publishable) key.

## Possible improvements

- Automated tests
- CSV export
- Interview reminders
- Dark mode

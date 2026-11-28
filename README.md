# JobTrip

**Live demo:** https://jsvenex.github.io/jobtrip/

A job application tracker for fresh graduates in Malaysia, with a **Jira-style Board** (drag & drop) and a sortable **List** view.

## Features
- Board view with 5 columns: Wishlist → Applied → Interview → Offer → Rejected (drag cards between columns)
- List view with sortable columns and inline status change
- Applied → Interview → Offer progress stepper (click a step in the editor to change stage)
- Jira-style status labels, priority tags and an "+ Add job" button per column
- Malaysia-focused: salary in RM/month, local job portals (JobStreet, Hiredly, MyFutureJobs, Maukerja…), free-text work location, graduate programmes
- Salary inputs format as you type (4000 → 4,000); long job links are shown shortened but stored in full
- Search + one-click filter panel and summary stats
- Stage details for Interview (rounds, Add to Google Calendar, prep checklist) and Offer (reply-by countdown, salary, allowances, start date, benefits)
- Timeline of every status change plus your own updates
- Insights page: application funnel, applications per week and which source works best
- Take-home pay calculator for Malaysia (EPF, SOCSO, EIS, PCB estimates) with side-by-side offer comparison
- Works without an account (saved in the browser), or sign in with an email link to sync jobs across devices

## Tech
- **Frontend:** React 18, TypeScript, Vite, plain CSS, native HTML5 drag & drop
- **Backend:** Supabase (PostgreSQL database, email-link auth, Row Level Security so each user only sees their own jobs)
- **Hosting:** GitHub Pages, deployed by GitHub Actions on every push

## Run
```bash
npm install
npm run dev
```

To turn on sign-in and sync, create a Supabase project, run `supabase/schema.sql` in its SQL editor, and copy `.env.example` to `.env` with your project URL and anon key. Without these the app runs fully in the browser.

# Nextstep Education Consultancy: MVP website

A Next.js 16 (App Router) + React 19 + Tailwind CSS v4 site built from *The Manual of Consultancy*.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

## What's inside

| Route | What it does |
| --- | --- |
| `/` | Animated hero with an interactive subject orbit, counters, department cards, a subject marquee, a services grid, an approach timeline, and an interactive 14-part job-description explorer |
| `/about` | Mission, vision, values, and an interactive leadership org chart (7 roles) |
| `/departments` | Tabs for A. Leadership, B. 25 subject consultancies, C. 9 professional services (deep-linkable `#academic`) |
| `/consultants` | Searchable, filterable explorer for all 25 subject consultants, with a detail modal |
| `/services` | The 9 cross-cutting services, each with a "Request this service" link that pre-fills the contact form |
| `/careers` | All 41 positions with search, department filter and sort |
| `/careers/[slug]` | The full job description in the manual's 14-part format, with a scroll-spy table of contents and print/PDF |
| `/careers/[slug]/apply` | A 5-step application wizard with draft autosave, CV drag-and-drop, and a review step |
| `/contact` | Validated consultation request form plus FAQ |

## Validation

All schemas live in `src/lib/validations.ts` (Zod 4). The **same schemas** run in the browser (react-hook-form) and on the server (server actions in `src/app/actions.ts`).

- Names: 2–50 letters (Latin and Ethiopic scripts), spaces, hyphens, apostrophes
- Email: RFC format, max 254 chars, normalised to lower case
- Phone: Ethiopian mobile (`09…`/`07…`/`+2519…`/`+2517…`) or E.164 international; spaces and dashes are stripped
- Dates: real calendar dates; date of birth 18–75 years; meeting date is a weekday in the next 6 months; start date within 12 months
- Cross-field rules: minimum degree and years of experience per position; experience must be plausible for the applicant's age; graduation year must be plausible for the date of birth
- CV: required, PDF/DOC/DOCX by extension and MIME type, ≤ 5 MB, and **magic bytes verified on the server**
- Text lengths with live counters, LinkedIn URL format, salary range, required consent/declaration checkboxes
- Spam and abuse protection: a honeypot field plus a per-IP in-memory rate limit

## Before going live

- Replace the placeholder contact details in `src/lib/data.ts` (`company`).
- Duty stations, leadership duties and service-line roles were written to fill out the manual's structure. Review them with HR.
- Server actions only log submissions for now (see the `TODO`s). Connect a database, email service and file storage.
- Set `NEXT_PUBLIC_SITE_URL` for correct sitemap and Open Graph URLs.

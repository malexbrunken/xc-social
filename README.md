# XC Social

A community and team-management platform built specifically for cross-country runners, coaches, parents, and school administrators.

## MVP features

- Email/password authentication with athlete, coach, parent, and school-admin roles
- Profile onboarding and athlete performance logs
- Community/team social feed
- Team discovery, membership applications, and coach approvals
- Team roster management
- Practices, races, and meetings with attendance responses
- PostgreSQL row-level security for every user-owned or team-scoped table
- Responsive dashboard and mobile navigation

## Stack

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4
- Supabase Auth, PostgreSQL, and Row Level Security
- Zod validation
- Vitest and Testing Library
- Vercel-ready deployment

## Local setup

### 1. Create a Supabase project

Create a project at [supabase.com](https://supabase.com). In the SQL editor, run:

`supabase/migrations/202607150001_initial_schema.sql`

This creates the tables, enums, indexes, authentication trigger, helper functions, and RLS policies.

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your project values:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

The browser key is intentionally public. Authorization is enforced in PostgreSQL by the migration's RLS policies. Never place the Supabase service-role key in a `NEXT_PUBLIC_*` variable.

For the smoothest local signup flow, either disable email confirmation temporarily under **Authentication → Providers → Email**, or confirm each test account by email.

### 3. Run the app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Exercise the main workflow

1. Register a coach account and create a team.
2. Register an athlete account in a private/incognito window.
3. Open the team and request to join.
4. Return as the coach and approve the request.
5. Create a practice or race as the coach.
6. RSVP as the athlete, share a feed post, and log a race result.

## Quality checks

```bash
npm test
npm run lint
npm run build
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import `malexbrunken/xc-social` in Vercel.
3. Add both Supabase environment variables to Preview and Production.
4. Deploy.
5. In Supabase Auth URL Configuration, set the production site URL and add the Vercel preview/production callback URLs.

## Security and product boundaries

This MVP deliberately excludes direct messaging, recruiting outreach, payments, and public profile access. Before enabling features involving minors, add:

- Terms, privacy policy, and community guidelines
- Report/block/moderation workflows
- School and coach identity verification
- Guardian-consent policy where legally required
- Data retention and account deletion
- Rate limiting and abuse monitoring
- A legal review covering COPPA, FERPA-adjacent school data, and applicable state privacy laws

## Next milestones

1. Supabase Storage image uploads and image moderation
2. Team chat using Supabase Realtime
3. Notifications and calendar export
4. Recruiting visibility controls and verified college-coach accounts
5. Stripe Connect team storefronts

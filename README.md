# TALA — Men's Pelvic Health & Wellness

> A private, clinical-grade pelvic floor training and wellness platform for men. Designed with restraint. Built without noise.

---

## Product Philosophy

TALA is an antidote to the high-friction, gamified, and loud wellness industry. It is a private utility designed for individuals who seek physical mastery and pelvic integrity without digital noise, pushy up-selling, or cloud surveillance.

The interface rejects the chaotic, high-contrast layouts of standard fitness trackers. Instead, it merges the functional clarity of premium dark interfaces with the spacious, soothing qualities of high-end editorial layouts — all built on a deep roasted espresso (`#2D1B10`) palette over a soft alabaster canvas (`#FAF8F5`).

---

## Features

### Authentication & Onboarding
- Email/password authentication via Supabase Auth
- First-run onboarding screen introducing the app's philosophy
- Setup screen to configure the user's display name and notification preferences
- Auth guard that smoothly routes users between onboarding → login → setup → home without flash or loop

### Dashboard (Home)
- Personalized greeting with current week and training block title
- **Consistency Roadmap** — a 7-day calendar strip showing completed days and current streak
- **Target Focus card** — displays the current week's hold time, rest time, and sets-per-day alongside a radial progress ring tracking reps completed today
- **Core Routine checklist** — pre-session warm-up steps (groin prep, diaphragmatic breathing) with tap-to-check completion, and a direct "Start" button into the trainer
- **Stamina Benchmark bar chart** — weekly hold-second trend built from the streak
- **Wellness & Education preview** — horizontal scroll of the 5 most recent wellness articles with category, title, and summary; tapping navigates to the full article reader

### Trainer (Squeeze & Hold)
- Animated ring timer (SVG-based) with real-time progress arc
- Three training phases: **Preparing → Squeeze → Relax & Drop**
- Phase-aware focus cues updated in real time
- **Set tracking** — protocol pill displays current set (e.g. "Set 1 of 3") calculated from today's logged reps; training auto-stops after one complete set
- Post-set celebration modal that tells you to rest and return for the next set, or congratulates you on completing all daily sets
- Live stats: current rep / total reps, cumulative hold seconds
- Pause/Resume and Exit controls
- **Supplementary exercise schedule** — shown before the session controls when exercises are assigned to the current week:
  - "Before Your Session" panel listing today's exercises with name, sets/reps/hold spec, and an info button opening a detail modal
  - Horizontal weekly schedule strip showing which exercises fall on each day of the week
  - Icon legend mapping each exercise type
  - Rest day detection and messaging

### Progress
- Three headline stat cards: Day Streak, Total Sessions, Current Week
- **Total Hold Time** — all-time cumulative hold seconds formatted as hours/minutes/seconds
- **Protocol Progress bar** — visual completion of the current clinical program (weeks completed / total weeks)
- **Weekly Activity bar chart** — hold seconds per day for the current week, built from real session logs
- **Current Week Focus** card — shows the clinical block title, focus area, and the four workout parameters (hold, rest, reps, sets)
- **Recent Sessions list** — up to 8 most recent logged sessions with date, reps, and hold time
- Pull-to-refresh to sync latest data from Supabase
- Clinical attribution footer (BAUS Jan 2025 / Prostate Cancer UK Apr 2025)

### Wellness
- Full-screen article library tab with pull-to-refresh
- Articles fetched from Supabase `articles` table — all published articles, no pagination limit
- **Grouped by category** — each category (Pelvic Floor & Kegels, Sexual Health, Mental Health, Physical Health) rendered as its own section with a distinct accent colour and icon
- Tapping any article opens the dedicated **Article Reader** screen:
  - Category label, title, read-time badge, and optional "Medically Reviewed By" badge
  - Summary lead section separated from the body
  - Full markdown body rendered with styled headings, paragraphs, bold, italic, and bullet lists
  - Tag pills
  - Sources list with publication names
  - Back navigation
- Clinical disclaimer footer on the list screen

### Settings
- **Profile** — editable display name synced to Supabase
- **Notification Reminder** — toggle daily reminder on/off (scheduled at 6:00 AM); note: requires a native Development Build for full notification support
- **Power User Mode** — unlocks the Custom Plan Builder; badge on the settings screen dynamically reads "Clinical" (with verified icon) when off and "Custom" (with tune icon) when on
- **Custom Plan Builder** — available in Power User Mode; configure squeeze time, rest time, and daily reps; custom values override the clinical program without advancing weekly progression
- **Reset Progress** — resets streak, week, and daily rep count with a confirmation modal
- **Sign Out** — ends the session and returns to the login screen

---

## Clinical Training Model

TALA structures training around three physiological phases:

### Phase I — Groin Circulation
Deep squats and glute bridges mobilise the surrounding muscle groups before isometric contractions. This localized vasodilation increases blood flow to the pelvic cavity and oxygenates the targeted muscular tissue.

### Phase II — Diaphragmatic Release (Reverse Kegel)
A tight, hyperactive pelvic floor is a primary driver of premature climax. TALA emphasizes deep diaphragmatic breathing to actively drop, stretch, and relax the pelvic floor before holds begin.

### Phase III — Isometric PC Isolation
Structured squeeze-and-hold intervals build raw endurance. The rest-to-squeeze ratio is managed to prevent cumulative fatigue. The custom plan builder enforces a safe minimum rest ratio.

The clinical program progresses over 12 weeks. Completing a session each day advances your streak; hitting a 7-day milestone automatically promotes you to the next training week — unless you are on a Custom Plan, in which case progression is paused.

---

## Data & Privacy

- **Supabase backend** — user profiles, session logs, the clinical training program, and wellness articles are stored in a hosted Postgres database
- **AsyncStorage local cache** — user state (streak, current week, custom plan params) is cached locally for instant load
- **Row Level Security** — all Supabase tables use RLS policies; users can only read/write their own data
- **Discrete notifications** — reminder text does not reference pelvic exercises or sexual health

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo (SDK 54) |
| Router | Expo Router (file-based) |
| Backend / Auth | Supabase (Postgres + Auth) |
| Local storage | AsyncStorage |
| Markdown rendering | react-native-markdown-display |
| Icons | @expo/vector-icons (MaterialIcons) |
| Fonts | Custom serif + sans-serif via expo-font |
| Notifications | expo-notifications (requires Dev Build) |

---

## Project Structure

```
app/
  _layout.tsx          # Root layout, RouteGuard, auth state management
  (auth)/
    onboarding.tsx     # First-run intro
    login.tsx          # Email/password login & sign-up
    setup.tsx          # Post-signup profile setup
  (tabs)/
    index.tsx          # Home / Dashboard
    trainer.tsx        # Squeeze & Hold trainer with ring timer
    progress.tsx       # Progress stats and session history
    wellness.tsx       # Wellness article library
    settings.tsx       # Settings and custom plan builder
    _layout.tsx        # Tab bar layout with safe-area insets
  article/
    [slug].tsx         # Article reader screen (markdown)

components/ui/
  button.tsx
  card.tsx
  loader.tsx
  modal.tsx
  ring-timer.tsx       # Animated SVG ring progress component
  supplemtary-schedule.tsx  # Supplementary exercise weekly schedule

context/
  AuthContext.tsx      # Session, setup status, sign in/out
  ProgramContext.tsx   # Training program, user state, session logging

lib/
  logs.ts              # Supabase workout log read/write
  notifications.ts     # Expo notification scheduling (6:00 AM)
  schedule.ts          # Supplementary exercise day-schedule builder
  supabase.ts          # Supabase client
  sync.ts              # Training program sync and local cache
  wellness.ts          # Article fetch functions (paginated + all)
```

---

## Database Schema (Supabase)

**Core tables**
- `user_profiles` — display name, current week, streak, custom plan params
- `workout_definitions` — clinical workout parameters per week/block
- `workout_logs` — completed session records (reps, hold time, duration)
- `training_programs` / `program_blocks` — structured 12-week program

**Wellness tables**
- `articles` — title, summary, markdown body, read time, status, category
- `categories` — slug, name (pelvic-floor, sexual-health, mental-health, physical-health)
- `article_sources` — source name and URL per article
- `article_tags` — tag strings per article

---

## Running Locally

```bash
pnpm install
pnpm start -c      # Start Metro with cleared cache
```

Requires a `.env.local` file with:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

> **Note:** Push notifications require a native Development Build. They will not trigger correctly in Expo Go.

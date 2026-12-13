# TurfExpress (TurfSync — Nashik Arena Pass)

A modern **Next.js 15 + TypeScript + Tailwind CSS** sports turf discovery, token-deposit pre-booking, and venue operations platform tailored for sports arenas in **Nashik**.

Players can browse live remaining hourly slots across 8 verified turfs, lock 1–4 consecutive hours using a low upfront **token deposit** (₹100–₹150/hr), receive an instant **QR Digital Boarding Pass**, and pay the remaining balance at the venue. Turf owners and ground managers get an isolated **PartnerOS** portal (`/owner-portal`) for PIN-gated access, token check-ins, venue balance tracking, and offline/walk-in slot synchronization.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Architecture & Flowcharts](#system-architecture--flowcharts)
  - [1. Application & Route Architecture](#1-application--route-architecture)
  - [2. Player Pre-Booking & Digital Pass Flow](#2-player-pre-booking--digital-pass-flow)
  - [3. Slot & Booking State Lifecycle](#3-slot--booking-state-lifecycle)
  - [4. Owner Portal (PartnerOS) Check-In & Offline Sync Flow](#4-owner-portal-partneros-check-in--offline-sync-flow)
- [Project Structure](#project-structure)
- [Data Model & State Persistence](#data-model--state-persistence)
- [Getting Started](#getting-started)
- [Demo Credentials & Pre-Loaded Data](#demo-credentials--pre-loaded-data)
- [Available Scripts](#available-scripts)

---

## Key Features

### Player Platform (`/`)
- **Live Slot Discovery & Filtering (`QuickFilterBar`, `PlayerView`)**: Search by venue name, locality, address, or amenities; filter by sport (`Football`, `Box Cricket`, `Padel / Tennis`, `Pickleball`), Nashik area/zone, date (Today / Tomorrow), and time bucket (`Morning`, `Afternoon`, `Evening Lights`, `Late Night`); sort by distance, price, or rating.
- **Multi-Hour Consecutive Booking (`PreBookingModal`)**: Select an open slot and dynamically extend the session from **1 to 4 consecutive hours** when adjacent slots on the same court are available, with automatic peak-hour pricing (`+₹100` for evening and late-night slots).
- **Token Deposit Checkout**: Pay only the venue's per-hour token deposit (`₹100` or `₹150` per hour) via simulated `UPI`, `GPay`, `PhonePe`, or `Card` checkout—keeping the remaining balance due at kickoff.
- **QR Digital Boarding Pass (`DigitalPassModal`)**: Generates a unique 6-character booking token (`#TR-XXXXX`) and an embedded QR code payload containing token ID, player name, venue, time slot, date, and balance due, plus confetti feedback on confirmation.
- **My Passes Drawer (`MyBookingsDrawer`)**: View all device-saved passes, reopen any QR pass, or track active vs. checked-in status.
- **Light / Dark Theme & Demo Reset**: Instant theme switching and one-click demo data reset from the navbar.

### Owner Portal — PartnerOS (`/owner-portal`)
- **PIN-Protected Security Gate (`OwnerSecurityGate`)**: Isolates owner operations behind a venue selector and Manager Security PIN.
- **Real-Time Venue KPIs (`OwnerDashboard`)**: Tracks confirmed bookings, token deposits collected, pending venue balance, collected venue balance, checked-in matches, and remaining open slots for a selected turf or across all turfs.
- **Token Lookup & Gate Check-In**: Verify `#TR-XXXXX` tokens at the turf gate and mark bookings as `checked_in`, automatically marking the venue balance collected and transitioning booked slots to `completed`.
- **Offline / Walk-In Slot Sync**: Block or unblock available slots (`booked_offline` ↔ `available`) for phone or walk-in reservations so online availability stays accurate.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| Framework | Next.js `15.1.7` (App Router) |
| Language | TypeScript `5.7.3` |
| UI Library | React `19.0.0` |
| Styling | Tailwind CSS `3.4.17`, PostCSS, `clsx`, `tailwind-merge` |
| Icons | `lucide-react` |
| QR Generation | `qrcode` |
| Confirmation FX | `canvas-confetti` |
| State & Storage | React Context (`TurfContext`) + Browser `localStorage` |

---

## System Architecture & Flowcharts

### 1. Application & Route Architecture

```mermaid
flowchart TD
    Root["RootLayout (app/layout.tsx)"] --> Provider["TurfProvider (context/TurfContext.tsx)"]
    Provider --> Seed["Mock Data & Persistence (data/mockTurfs.ts + localStorage)"]

    Provider --> PlayerRoute["/ (app/page.tsx)"]
    Provider --> OwnerRoute["/owner-portal (app/owner-portal/page.tsx)"]

    PlayerRoute --> Navbar["Navbar + Theme & Reset"]
    PlayerRoute --> Hero["Hero + EditorialSection"]
    PlayerRoute --> PlayerView["PlayerView (QuickFilterBar + TurfCard Grid)"]
    PlayerRoute --> Modals["PreBookingModal / DigitalPassModal / HowItWorksModal / MyBookingsDrawer"]

    OwnerRoute --> AuthCheck{"isOwnerAuthenticated?"}
    AuthCheck -- "No" --> Gate["OwnerSecurityGate (PIN Login)"]
    Gate -- "Valid PIN" --> OwnerDash
    AuthCheck -- "Yes" --> OwnerNav["OwnerPortalNav"]
    OwnerNav --> OwnerDash["OwnerDashboard (KPIs, Token Check-In, Slot Sync)"]
    OwnerDash --> PassPreview["DigitalPassModal"]
```

### 2. Player Pre-Booking & Digital Pass Flow

```mermaid
flowchart TD
    Start["Player browses /"] --> Filter["Filter by Sport, Locality, Date, Time Bucket & Search"]
    Filter --> PickSlot["Click an available hourly slot on a TurfCard"]
    PickSlot --> OpenModal["Open PreBookingModal"]
    OpenModal --> Duration["Check consecutive slots on same court (1 to 4 hours)"]
    Duration --> Details["Enter Player Name, Phone, Email, Team Size & Notes"]
    Details --> PayMethod["Select Payment Method (UPI / GPay / PhonePe / Card)"]
    PayMethod --> Checkout["Confirm & Pay Token Deposit (₹100–₹150/hr)"]
    Checkout --> CreateBooking["TurfContext.createBooking()"]
    CreateBooking --> UpdateSlots["Mark selected slot(s) as booked_token"]
    CreateBooking --> GenToken["Generate #TR-XXXXX Token & TXN ID"]
    UpdateSlots --> SaveLocal["Persist slots & bookings to localStorage"]
    GenToken --> SaveLocal
    SaveLocal --> ShowPass["Open DigitalPassModal with QR Code & Confetti"]
    ShowPass --> Drawer["Pass saved in MyBookingsDrawer for gate arrival"]
```

### 3. Slot & Booking State Lifecycle

```mermaid
flowchart LR
    subgraph SlotStates["TimeSlot Status Lifecycle"]
        Avail["available"]
        BookedTok["booked_token"]
        BookedOff["booked_offline"]
        Comp["completed"]

        Avail -- "Player pays token deposit" --> BookedTok
        BookedTok -- "Booking cancelled" --> Avail
        BookedTok -- "Owner checks in token at gate" --> Comp
        Avail -- "Owner blocks walk-in / phone slot" --> BookedOff
        BookedOff -- "Owner unblocks slot" --> Avail
    end

    subgraph BookingStates["Booking Status Lifecycle"]
        Active["token_active"]
        CheckedIn["checked_in"]
        Cancelled["cancelled"]

        Active -- "checkInBooking(tokenId)" --> CheckedIn
        Active -- "cancelBooking(bookingId)" --> Cancelled
    end
```

### 4. Owner Portal (PartnerOS) Check-In & Offline Sync Flow

```mermaid
flowchart TD
    Visit["Manager navigates to /owner-portal"] --> GateCheck{"Authenticated in localStorage?"}
    GateCheck -- "No" --> PinForm["Enter Manager PIN in OwnerSecurityGate"]
    PinForm -- "Valid PIN" --> Dash["Load OwnerDashboard"]
    PinForm -- "Invalid PIN" --> Denied["Show Access Denied error"]
    GateCheck -- "Yes" --> Dash

    Dash --> Scope["Select Managed Turf or 'All Managed City Turfs'"]
    Scope --> KPIs["Compute Today's KPIs (Deposits, Pending/Collected Balance, Open Slots)"]

    Dash --> Action{"Manager Action"}
    Action -- "Token Check-In" --> SearchTok["Enter or quick-select #TR-XXXXX"]
    SearchTok --> Verify{"verifyToken() matches?"}
    Verify -- "No" --> NotFound["Display Token Not Found"]
    Verify -- "Yes" --> CheckIn["Click Check-In -> checkInBooking()"]
    CheckIn --> MarkDone["Booking -> checked_in, Slot -> completed, Balance -> Collected"]

    Action -- "Offline Sync" --> ToggleBlock["Click Block/Unblock on a TimeSlot"]
    ToggleBlock --> SyncSlot["toggleSlotOfflineBlock() switches available <-> booked_offline"]
```

---

## Project Structure

```text
turf project/
├── app/
│   ├── globals.css              # Global Tailwind styles and custom theme utilities
│   ├── layout.tsx               # Root layout wrapping app in TurfProvider
│   ├── not-found.tsx            # Custom 404 page
│   ├── page.tsx                 # Public Player Platform (/)
│   └── owner-portal/
│       └── page.tsx             # Restricted PartnerOS Portal (/owner-portal)
├── components/
│   ├── DigitalPassModal.tsx     # QR boarding pass display & check-in preview
│   ├── EditorialSection.tsx     # Platform narrative & value proposition section
│   ├── Footer.tsx               # Supporting footer component
│   ├── Hero.tsx                 # Hero banner with CTA
│   ├── HeroVideo.tsx            # Embedded hero media showcase
│   ├── HowItWorksModal.tsx      # Token deposit model explainer modal
│   ├── MyBookingsDrawer.tsx     # Slide-over drawer for saved passes
│   ├── Navbar.tsx               # Player navigation, theme toggle, demo reset
│   ├── OwnerDashboard.tsx       # PartnerOS KPIs, token check-in & slot table
│   ├── OwnerPortalNav.tsx       # PartnerOS header navigation & logout
│   ├── OwnerSecurityGate.tsx    # PIN-based authentication screen
│   ├── PlatformFooter.tsx       # Main platform footer
│   ├── PlayerView.tsx           # Filtered turf discovery & live slot count
│   ├── PreBookingModal.tsx      # Multi-hour selection & token deposit checkout
│   ├── QuickFilterBar.tsx       # Search, sport, locality, date & time filters
│   └── TurfCard.tsx             # Venue card with ratings, specs & slot grid
├── context/
│   └── TurfContext.tsx          # Centralized booking, slot, auth & theme state
├── data/
│   └── mockTurfs.ts             # 8 Nashik turfs, slot generator & sample bookings
├── types/
│   └── turf.ts                  # TypeScript interfaces (Turf, TimeSlot, Booking, etc.)
├── next.config.mjs              # Next.js configuration (image domains & tracing)
├── tailwind.config.ts           # Custom color palette (brunswick, champagne, moss, etc.)
├── tsconfig.json                # TypeScript config with @/* path alias
└── package.json                 # Dependencies and npm scripts
```

---

## Data Model & State Persistence

All domain types are defined in `types/turf.ts`:
- **`Turf`**: Venue metadata (`id`, `name`, `locality`, `zone`, `sports`, `baseHourlyPrice`, `tokenDepositPrice`, `operatingHours`, `surfaceType`, etc.).
- **`TimeSlot`**: Hourly bookable unit per turf, sport, and date with `status` (`available`, `booked_token`, `booked_offline`, `completed`), `price`, `tokenDeposit`, and `balanceDue`.
- **`Booking`**: Generated booking record containing `tokenId` (`#TR-XXXXX`), `durationHours`, `depositPaid`, `balanceDue`, `paymentMethod`, `paymentTxnId`, and `status` (`token_active`, `checked_in`, `cancelled`).

Client state is persisted in browser `localStorage` under:
- `turf_slots_nashik_v3`
- `turf_bookings_nashik_v3`
- `turf_theme_v1`
- `turf_owner_auth_v1`

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (recommended Node.js 20+)
- **npm** (comes with Node.js)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone git@github.com:SleepySum/TurfExpress.git
cd TurfExpress

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the **Player Platform**, or [http://localhost:3000/owner-portal](http://localhost:3000/owner-portal) for the **PartnerOS Owner Portal**.

---

## Demo Credentials & Pre-Loaded Data

Because the platform runs with an interactive local state engine (`TurfContext`), you can test the entire end-to-end flow immediately without external backend setup:

- **Owner Portal Demo PINs** (`/owner-portal`):
  - `8492` *(recommended)*, `1234`, `admin`, or `8492K`
- **Pre-Populated Active Booking Tokens** (for Today):
  - `#TR-8492K` — Big Bounce Turf (Football, 7:00 PM – 8:00 PM)
  - `#TR-3190M` — Big Bounce Turf (Box Cricket, 8:00 PM – 9:00 PM)
  - `#TR-9041P` — Kridabhumi - The Multisports Turf (Box Cricket, 6:00 PM – 7:00 PM)
- **Pre-Loaded Nashik Venues (8 Turfs)**:
  - Big Bounce Turf (Govind Nagar)
  - Green Field The Multisports Turf (Amrutdham Rd, Panchavati)
  - Maidaan Multi Sports Turf (Konark Nagar, Panchavati)
  - Kridabhumi - The Multisports Turf (Dwarka)
  - Green Square Turf (Mahiravni — Open 24 Hours)
  - The Cricket Crest Multisports Turf (Nashik Road)
  - Turf Rush (Pathardi Phata)
  - Chak De Turf (Pakhal Road)

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs the Next.js development server |
| `npm run build` | Builds the production application bundle |
| `npm run start` | Starts the production Next.js server |
| `npm run lint` | Runs Next.js ESLint checks |

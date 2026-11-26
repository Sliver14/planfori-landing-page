# PLANFORI
## Development Roadmap & Task Breakdown

**Product:** Planfori  
**Version:** 1.0  
**Target Delivery:** MVP Launch (Phase 1 & Phase 2) + Post-MVP Expansion (Phase 3)  
**Cadence:** 2-Week Sprints

---

## 1. Roadmap Overview

| Phase | Focus | Duration | Target Milestone |
|---|---|---|---|
| **Phase 0: Foundation & Design** | Design system, repo setup, CI/CD, DB schema | Weeks 1–2 | Interactive Figma prototype + Staging API live |
| **Phase 1: Core Application** | Auth, Dashboards, Events, Budgets, Tasks, Overview | Weeks 3–8 | Internal Alpha (Individual & Planner core flows) |
| **Phase 2: Event Coordination** | Vendors, Shortlisting, Bookings, Payments, Guests, Souvenirs, Notifications | Weeks 9–14 | Closed Beta (Nigeria & Ghana testers) |
| **Phase 3: Hardening & Launch** | UAT, security audit, Marketing site launch, App Store / Play Store submission | Weeks 15–16 | **MVP Public Launch (v1.0)** |
| **Phase 4: Post-MVP Expansion** | Team collaboration, Client portals, Marketplace, AI recommendations | Weeks 17+ | v1.1 – v2.0 Releases |

---

## 2. Detailed Sprint & Task Breakdown

### Phase 0: Foundation & Design (Weeks 1–2)
* **Design:**
  * Finalize Design System (Deep Navy `#17243A`, Orange `#F28C45`, Cream `#FFF8F0`, Inter typography, reusable cards/inputs/modals).
  * Complete high-fidelity Priority 1 mobile screens & interactive prototype.
* **Engineering:**
  * Initialize monorepo/repositories (`mobile`, `api`, `web-marketing`, `web-admin`).
  * Configure PostgreSQL, Redis, Prisma ORM, and initial migrations.
  * Set up GitHub Actions CI (lint, typecheck, unit tests) and staging environment.
  * Implement standard API response/error envelope and Swagger/OpenAPI docs.

---

### Phase 1: Core Application (Weeks 3–8)

#### Sprint 1 (Weeks 3–4): Auth, Onboarding & Dashboards
* **Backend:**
  * Implement `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/forgot-password`.
  * Implement `WorkspaceGuard` and RBAC (`INDIVIDUAL`, `PLANNER`, `ADMIN`).
  * Seed `NG` (`NGN`) and `GH` (`GHS`) country/currency defaults and `event_categories`.
  * Build `/dashboard` aggregation endpoint for both Individual and Planner roles.
* **Mobile:**
  * Build Splash, Welcome, Registration, Login, and Account Type Selection screens.
  * Build Country/Currency onboarding step.
  * Implement Individual Dashboard & Professional Planner Dashboard (with empty states).

#### Sprint 2 (Weeks 5–6): Events, Clients & Automated Budgets
* **Backend:**
  * Implement `/clients` CRUD for Professional Planners.
  * Implement `/events` CRUD with strict `owner_id` / `client_id` isolation.
  * Build `BudgetService` automated allocation engine (percentage splits by event category + integer remainder handling) and manual override endpoints.
  * Build `/expenses` CRUD with estimated vs. actual totals and overrun flags.
* **Mobile:**
  * Build My Events list, Create Event wizard, and Event Workspace switcher.
  * Build Clients list and Client Profile screens (Planner flow).
  * Build Budget Overview, Auto/Manual allocation toggle, Category editor, and Add Expense modal.

#### Sprint 3 (Weeks 7–8): Tasks, Checklists & Event Overview
* **Backend:**
  * Seed event-category checklist templates (Weddings, Traditional Weddings, Birthdays, Burials, etc.).
  * Auto-generate suggested tasks on event creation based on event date.
  * Implement `/tasks` CRUD and completion tracking.
  * Build `/events/:eventId/overview` endpoint (countdown, milestones, upcoming deadlines, completion %, budget utilization).
* **Mobile:**
  * Build Tasks screen (suggested + custom tasks, filters, completion toggles, overdue highlights).
  * Build integrated Event Overview screen (Timeline tab/section + Progress Report cards).
  * **Milestone:** *Internal Alpha Release (Core Planning Loop Complete).*

---

### Phase 2: Event Coordination (Weeks 9–14)

#### Sprint 4 (Weeks 9–10): Vendor Discovery & Shortlisting
* **Backend:**
  * Implement `/vendors` search/filter API (`country_code`, `category`, `city`, `q`).
  * Implement custom vendor creation and `/events/:eventId/shortlist` endpoints.
  * Set up S3/R2 signed URL uploads for vendor portfolio images.
  * Seed initial curated Nigerian and Ghanaian vendor categories & sample listings.
* **Mobile:**
  * Build Vendors directory, category chips, search bar, and Vendor Profile screen.
  * Build Shortlist & Vendor Comparison view inside the Event Workspace.

#### Sprint 5 (Weeks 11–12): Bookings & Payment Tracking
* **Backend:**
  * Implement `/bookings` CRUD with status transitions (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`).
  * Implement `/payments` CRUD (`DEPOSIT`, `INSTALLMENT`, `FINAL`) with automatic outstanding balance calculation.
  * Link payment/booking totals into Event Overview and Budget actuals.
* **Mobile:**
  * Build Bookings list, Create Booking modal, and Booking Detail screen.
  * Build Payments tracker, Record Payment modal, and confirmation dialogs for deletions.

#### Sprint 6 (Weeks 13–14): Guest Experience, Souvenirs & Notifications
* **Backend:**
  * Implement `/guests` CRUD (grouping, invitation status, RSVP, attendance, special notes).
  * Implement `/souvenirs` CRUD (guest-count quantity estimation, budget linkage, order status).
  * Set up BullMQ reminder worker + Expo Push / FCM & APNs integration for task, booking, and payment deadlines.
* **Mobile:**
  * Build Guest Experience module (Guest List tab, Souvenirs tab, Guest Arrangements).
  * Build Notifications center and Settings/Profile screen.
  * **Milestone:** *Closed Beta Release (Nigeria & Ghana test cohort).*

---

### Phase 3: Hardening, Marketing Website & Launch (Weeks 15–16)

#### Sprint 7 (Weeks 15–16): Marketing Site, UAT & Store Submission
* **Web:**
  * Build and deploy Next.js Marketing Website (features, individual vs. planner value prop, packages, FAQ, `/public/early-access` form, Google Play & App Store badges).
  * Deploy lightweight Admin Portal for managing vendor listings, categories, and user support.
* **QA & Release:**
  * Execute full UAT test plan across Android and iOS devices.
  * Perform security review (auth, workspace isolation, rate limiting).
  * Prepare App Store Connect & Google Play Console assets, privacy policies, and store builds via EAS.
  * **Milestone:** *MVP v1.0 Public Launch.*

---

### Phase 4: Post-MVP Expansion (Weeks 17+)
* **v1.1:** Team member invitations and role-based task assignment for Professional Planners.
* **v1.2:** Read-only Client Progress Sharing links / Client Portals.
* **v1.3:** Digital invitations and guest self-service RSVP links; seating/table assignments.
* **v2.0:** Full vendor self-service portal, AI budget & planning recommendations, and optional direct payment gateway integrations (Paystack / Flutterwave) if validated.

# PLANFORI
## Technical Architecture Document (TAD)

**Product:** Planfori  
**Tagline:** Every Event. Planned for You.  
**Document Version:** 1.0  
**Product Stage:** Pre-Development / MVP Architecture  
**Initial Markets:** Nigeria (NGN) and Ghana (GHS)  
**Platforms:** Android, iOS (Mobile App) & Web (Marketing Landing Page + Admin Portal)

---

## 1. Purpose & Architectural Goals

This document defines the technical architecture, technology stack, system boundaries, security controls, and scalability patterns for Planfori. It resolves Open Product Decision #10 from the [Product Requirements Document](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/product_requirement_document.md) and aligns with the [UI/UX Design & User Flow Document](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/UI/UX%20Design%20%26%20User%20Flow%20Document.md).

### Core Architectural Principles

1. **App-First Experience:** Core event-planning workflows live in the Android and iOS mobile applications; the public website is strictly a marketing, early-access, and app-download landing page.
2. **Strict Workspace Isolation:** Every event has an independent workspace. Individual events are scoped to `owner_id`, and professional planner events are scoped to `planner_id` and `client_id` with enforced row-level authorization.
3. **Offline-Resilient Mobile UX:** Reliable read/write caching for unreliable mobile networks across Nigeria and Ghana, with optimistic UI updates and background sync.
4. **Modular Monolith Backend:** Fast to build and deploy for MVP while maintaining clean domain boundaries (`auth`, `events`, `budgets`, `tasks`, `vendors`, `bookings`, `payments`, `guests`, `notifications`, `admin`) for future service extraction.
5. **Multi-Currency & Localization Ready:** Monetary values stored in minor units (integers, e.g., kobo/pesewas) alongside explicit ISO 4217 currency codes (`NGN`, `GHS`) and timezone-aware timestamps.

---

## 2. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Applications"]
        IOS["iOS App (React Native / Expo)"]
        AND["Android App (React Native / Expo)"]
        WEB["Marketing Website (Next.js)"]
        ADM["Admin Portal (Next.js)"]
    end

    subgraph Edge["Edge & Delivery"]
        CDN["Cloudflare / CDN"]
        S3["Object Storage (S3 / R2)\nVendor Portfolios & Assets"]
    end

    subgraph Backend["Backend Services (Modular Monolith)"]
        API["REST API Gateway (NestJS / TypeScript)"]
        AUTH["Auth & RBAC Module"]
        CORE["Core Planning Modules\n(Events, Budgets, Tasks, Guests)"]
        COORD["Coordination Modules\n(Vendors, Bookings, Payments)"]
        NOTIF["Notification & Reminder Worker (BullMQ)"]
    end

    subgraph Data["Data & Messaging"]
        PG[("PostgreSQL\nPrimary Relational DB")]
        REDIS[("Redis\nCache, Rate Limit & Job Queue")]
        PUSH["FCM / APNs\nPush Notifications"]
        EMAIL["Transactional Email\n(Resend / Postmark)"]
    end

    IOS & AND --> API
    WEB --> CDN
    WEB -->|"Early Access API"| API
    ADM --> API
    API --> AUTH & CORE & COORD
    CORE & COORD --> PG
    API --> REDIS
    API --> S3
    S3 --> CDN
    NOTIF --> REDIS
    NOTIF --> PG
    NOTIF --> PUSH & EMAIL
```

---

## 3. Recommended Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Mobile App** | React Native (Expo SDK, TypeScript) | Single codebase for Android & iOS, native performance, OTA updates via EAS, strong UI ecosystem. |
| **Mobile State & Sync** | TanStack Query + Zustand + MMKV/AsyncStorage | Automatic caching, background refetching, optimistic updates, and persistent local state. |
| **Marketing Website** | Next.js (App Router, TypeScript, Tailwind CSS) | Fast SSR/SSG for SEO, early-access capture, pricing display, and App Store/Play Store routing. |
| **Admin Portal** | Next.js (TypeScript, Tailwind CSS, shadcn/ui) | Shared web tooling for platform administrators to manage categories, vendors, and users. |
| **Backend API** | Node.js + NestJS (TypeScript) | Structured modular architecture, built-in validation (`class-validator`), OpenAPI/Swagger generation, DI. |
| **Primary Database** | PostgreSQL 16 | ACID compliance for financial/budget tracking, relational integrity, JSONB for flexible metadata. |
| **ORM / Migrations** | Prisma ORM | Type-safe database queries, declarative schema, and versioned SQL migrations. |
| **Cache & Queues** | Redis + BullMQ | Rate limiting, JWT refresh token revocation, dashboard caching, and scheduled deadline reminders. |
| **Object Storage** | Cloudflare R2 or AWS S3 | Cost-effective storage for vendor portfolio images, user avatars, and receipt uploads. |
| **Push & Email** | Expo Push / FCM + APNs; Resend | Reliable cross-platform push notifications and transactional emails (password reset, reminders). |
| **Monitoring** | Sentry + OpenTelemetry / Pino | Crash reporting on mobile/API, structured JSON logs, and latency tracking. |

---

## 4. Domain & Module Architecture

The backend is organized into isolated domain modules communicating via well-defined service interfaces:

1. **Identity & Access (`auth`)**: Registration, login, JWT access/refresh token rotation, password reset, account type selection (`INDIVIDUAL`, `PLANNER`, `ADMIN`), country (`NG`, `GH`), and default currency (`NGN`, `GHS`).
2. **Client & Workspace Management (`clients`, `events`)**: Client profiles for professional planners; multi-event creation, status lifecycle (`PLANNING`, `ACTIVE`, `COMPLETED`, `ARCHIVED`), and strict workspace scoping.
3. **Budget Engine (`budgets`)**: Automated rule-based category allocation by event type (e.g., Wedding, Birthday, Burial/Memorial), manual overrides, custom categories, estimated vs. actual tracking, and overrun detection.
4. **Checklist & Task Engine (`tasks`)**: Template-driven checklists generated from event category and event date, custom tasks, deadlines, assignments (including planner team members), and completion progress calculation.
5. **Vendor & Coordination (`vendors`, `bookings`, `payments`)**: Curated vendor directory, search/filtering by category and service area, shortlisting & comparison, quotation recording, booking lifecycle, deposit/balance tracking, and payment history (record-keeping only in MVP).
6. **Guest Experience (`guests`, `souvenirs`)**: Guest list management, grouping, invitation/RSVP/attendance tracking, souvenir planning, quantity estimation from guest count, supplier tracking, and budget linkage.
7. **Event Overview & Reporting (`overview`)**: Aggregated read model combining countdown, milestones, task/booking/payment deadlines, completion percentage, budget utilization, and RSVP statistics.
8. **Notifications & Reminders (`notifications`)**: Scheduled BullMQ jobs scanning upcoming task, booking, and payment deadlines and dispatching push/in-app notifications.

---

## 5. Key Technical Flows

### 5.1 Automated Budget Allocation Flow
1. User enters `total_budget` (e.g., `5000000` NGN) and selects `allocation_mode = AUTO`.
2. `BudgetService` loads the active `BudgetTemplate` for the event's `category_id` (e.g., Traditional Wedding).
3. Each template category carries a target percentage weight (summing to 100%).
4. System computes integer minor-unit allocations per category, assigning any rounding remainder to `Miscellaneous`.
5. Allocations are persisted as `BudgetCategory` rows; user can freely edit, add custom categories, or switch to manual mode without losing recorded expenses.

### 5.2 Workspace Isolation & Authorization
Every request targeting an event resource (`/events/:eventId/...`) passes through a `WorkspaceGuard`:
1. Verify valid JWT and extract `userId` and `role`.
2. Load `Event` by `eventId`.
3. Confirm access:
   - **Individual:** `event.owner_id === userId`
   - **Planner:** `event.owner_id === userId` OR user is an active `TeamMember` assigned to the planner's workspace with appropriate permission.
   - **Admin:** Restricted to platform configuration and support endpoints; cannot mutate private user event data without explicit audit-logged support action.
4. Reject unauthorized access with `403 Forbidden` (or `404` to prevent resource enumeration).

### 5.3 Event Overview Aggregation
To keep the Event Overview screen fast (< 300ms p95):
- `OverviewService` executes parallelized SQL aggregations (task counts, sum of estimated/actual expenses, booking status counts, payment balances, RSVP breakdown, souvenir progress) within a single read transaction.
- Frequently accessed dashboard summaries are cached in Redis for 60 seconds and invalidated on any write to that event's tasks, budgets, bookings, payments, or guests.

---

## 6. Security & Data Protection

* **Authentication:** Short-lived JWT access tokens (15 min) + opaque rotating refresh tokens (30 days) stored hashed in PostgreSQL/Redis. Passwords hashed with `argon2id`.
* **Transport Security:** TLS 1.3 enforced across all API, web, and storage endpoints.
* **Data Privacy:** Minimal PII collection; guest contact details and client records encrypted at rest (AES-256 managed DB encryption).
* **Input Validation & Rate Limiting:** Strict DTO schema validation on all endpoints; Redis-backed rate limiting on auth (`/login`, `/register`, `/forgot-password`) and public early-access endpoints.
* **Audit Logging:** Immutable audit trail for authentication events, role changes, and destructive actions (event deletion, payment record deletion).

---

## 7. Non-Functional Targets (MVP)

| Metric | Target |
|---|---|
| **API Availability** | 99.5% uptime |
| **API Latency (p95)** | < 300 ms for standard reads; < 500 ms for overview aggregations |
| **Mobile Cold Start** | < 2.5 seconds on mid-range Android devices |
| **Media Upload Limit** | Max 10 MB per image, compressed client-side before upload |
| **Backup RPO / RTO** | RPO <= 24 hours (automated daily snapshots + WAL); RTO <= 4 hours |

---

## 8. Future Architecture Readiness (Post-MVP)

* **Direct Payment Gateways:** Modular `payments` boundary allows plugging in Paystack / Flutterwave webhooks later without altering core budget/booking ledgers.
* **Vendor Portal:** `vendors` module can expose separate vendor-scoped JWT roles for self-service profile and lead management.
* **Client Portals:** Read-only tokenized share links or client accounts scoped to `client_id` for sharing event progress.
* **AI Recommendations:** Async worker integration for smart budget adjustments and vendor matching based on historical anonymized event data.

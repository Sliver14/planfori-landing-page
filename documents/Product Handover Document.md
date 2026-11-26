# PLANFORI
## Product Handover Document

**Product:** Planfori  
**Tagline:** Every Event. Planned for You.  
**Version:** 1.0  
**Target Markets:** Nigeria and Ghana  
**Prepared For:** Engineering, Design, QA, Product & Operations Teams

---

## 1. Executive Handover Summary

Planfori is an app-first digital event-planning platform built for **Individuals & Families** organizing personal celebrations and **Professional Event Planners** managing multiple clients and events. This handover package consolidates all product, design, architecture, data, testing, and operational documentation required to build, launch, and maintain Planfori v1.0.

---

## 2. Complete Documentation Inventory

| Document | Purpose | Location |
|---|---|---|
| **Product Concept (Updated)** | Core vision, problem, features, business model, validation, risks | [product_concept2.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/product_concept2.md) |
| **Product Requirements (PRD)** | Detailed functional requirements (`FR-*`), non-functional specs, MVP scope | [product_requirement_document.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/product_requirement_document.md) |
| **UI/UX Design & User Flows** | Brand palette, typography, screen specs, user flows, empty/error states | [UI/UX Design & User Flow Document.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/UI/UX%20Design%20%26%20User%20Flow%20Document.md) |
| **Technical Architecture (TAD)** | System architecture, stack choices, security, workspace isolation | [Technical Architecture Document.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/Technical%20Architecture%20Document.md) |
| **Database Schema & API Docs** | PostgreSQL ERD, table specs, indexes, REST `/api/v1` endpoints | [Database Schema & API Documentation.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/Database%20Schema%20%26%20API%20Documentation.md) |
| **Development Roadmap & Tasks** | Phased 16-week MVP sprint plan and post-MVP expansion | [Development Roadmap & Task Breakdown.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/Development%20Roadmap%20%26%20Task%20Breakdown.md) |
| **Testing & UAT Document** | Test pyramid, automated coverage targets, UAT matrix, launch criteria | [Testing & User Acceptance Document.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/Testing%20%26%20User%20Acceptance%20Document.md) |
| **Deployment & Maintenance** | Environments, CI/CD, migrations, EAS releases, backups, runbooks | [Deployment & Maintenance Guide.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/Deployment%20%26%20Maintenance%20Guide.md) |

---

## 3. Critical Product Decisions & Guardrails

Incoming teams must preserve the following non-negotiable product rules:

1. **App-First Delivery:** All event-management functionality lives in the Android and iOS mobile apps. The website is strictly a marketing, early-access, and app-download landing page.
2. **Strict Workspace Isolation:** Every event has an isolated workspace. Individual multi-event data and Professional Planner multi-client data must never leak across workspaces.
3. **Budget Flexibility:** Automated budget allocation is a starting point—users must always be able to edit allocations, add custom categories, increase overall budgets, or allocate manually.
4. **No Transaction Commissions in Business Model:** Monetization is based on Individual Event Packages (Starter, Premium, Concierge), Professional Planner Subscriptions, and Vendor Subscriptions/Listings. Payment tracking in MVP is record-keeping only.
5. **Integrated Event Overview:** Timeline and Progress Reports are merged into one unified `Event Overview` module.
6. **Guest Experience Beyond Lists:** Guest management includes Guest Gifts & Souvenirs (budgeting, quantity estimation, supplier & delivery tracking) and special guest arrangements.

---

## 4. Open Decisions Requiring Sign-Off Before Sprint 2

Before implementing billing/tier gates and seeded templates, Product and Leadership should finalize:
1. **Final Package Pricing & Tier Limits:** Exact NGN/GHS prices for Starter/Premium/Concierge and Planner tiers (e.g., max active events, clients, team seats).
2. **Category Budget Allocation Rules:** Exact percentage splits per event category (Wedding, Traditional Wedding, Birthday, Burial/Memorial, etc.).
3. **Vendor Verification Policy:** Criteria for curated/verified vendor badges and dispute handling in Nigeria and Ghana.
4. **Client Progress Sharing Scope:** Whether read-only share links for planner clients are included in v1.0 or deferred to v1.2.

---

## 5. Immediate Next Steps for Onboarding Teams

1. **Product & Design:** Review open decisions above; kick off Phase 0 UI/UX deliverables (Design System & Priority 1 Figma screens).
2. **Backend & DevOps:** Provision staging PostgreSQL, Redis, S3/R2, and initialize the NestJS + Prisma repository using the schema in [Database Schema & API Documentation.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/Database%20Schema%20%26%20API%20Documentation.md).
3. **Mobile:** Initialize the Expo (React Native + TypeScript) project with TanStack Query, Sentry, and the Planfori design tokens (`#17243A`, `#F28C45`, `#FFF8F0`).
4. **QA:** Prepare physical Android/iOS test devices and set up the UAT tracking sheet from [Testing & User Acceptance Document.md](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/Testing%20%26%20User%20Acceptance%20Document.md).
5. **Marketing:** Launch the Next.js landing page early to begin collecting `early_access_leads` and validating demand in Nigeria and Ghana.

---

**PLANFORI**  
*Every Event. Planned for You.*

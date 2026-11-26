# PLANFORI
## Testing & User Acceptance Testing (UAT) Document

**Product:** Planfori  
**Version:** 1.0  
**Scope:** MVP Mobile App (Android & iOS), Backend API, and Marketing Website  
**Reference:** [Product Requirements Document](file:///c:/Users/dell/Downloads/event-planning-platform-landing-page/documents/product_requirement_document.md)

---

## 1. Testing Strategy

Planfori uses a four-tier testing pyramid to ensure financial accuracy, strict workspace isolation, and reliable mobile UX across Nigeria and Ghana network conditions:

| Test Level | Tools | Responsibility | Frequency |
|---|---|---|---|
| **Unit Tests** | Jest / Vitest | Backend & Mobile Developers | Every PR (CI) |
| **Integration & API Tests** | Supertest + Testcontainers (PostgreSQL) | Backend Developers | Every PR (CI) |
| **End-to-End (E2E) Mobile** | Maestro / Detox | QA Engineer | Nightly & Release Candidates |
| **User Acceptance Testing (UAT)** | Manual Test Matrix on Physical Devices | Product Owner, QA, Beta Cohort | End of Phase 2 & Pre-Launch |

---

## 2. Automated Test Coverage Targets

* **Budget & Payment Math:** 100% unit test coverage on automated allocation rounding, remaining-funds recalculation, overrun detection, and booking balance math (integer minor units).
* **Authorization & Isolation:** Integration tests verifying that `User A` cannot read, update, or delete `User B`'s events, budgets, guests, or planner clients (`403`/`404` enforced).
* **API Contract Validation:** Schema validation tests for all `POST`/`PATCH` endpoints ensuring malformed inputs return structured `400` errors.

---

## 3. MVP User Acceptance Testing (UAT) Test Cases

### 3.1 Authentication & Onboarding (`FR-AUTH`)
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| **UAT-AUTH-01** | Individual registration (Nigeria) | Register with email, select `Individual`, choose `Nigeria`. | Account created, default currency set to `NGN`, Individual Dashboard shown. |
| **UAT-AUTH-02** | Planner registration (Ghana) | Register with email, select `Professional Event Planner`, choose `Ghana`. | Account created, default currency set to `GHS`, Planner Dashboard with `Clients` tab shown. |
| **UAT-AUTH-03** | Password recovery | Tap "Forgot Password", enter registered email, follow reset link. | User receives reset email and can sign in with new password. |

### 3.2 Multi-Event & Workspace Isolation (`FR-EVENT`, `FR-PLANNER`)
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| **UAT-EVT-01** | Create multiple events (Individual) | Create Event A ("Birthday") and Event B ("Traditional Wedding"). | Both appear in `My Events`. Budgets, tasks, and guests in Event A do not appear in Event B. |
| **UAT-EVT-02** | Client-event association (Planner) | Create Client X and Client Y; create an event for each. | Each event displays its assigned client; switching workspaces keeps client data strictly separated. |

### 3.3 Budget Allocation & Expenses (`FR-BUD`)
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| **UAT-BUD-01** | Automated budget allocation | Create Wedding event with `5,000,000 NGN` budget, select `Auto Allocate`. | Funds are distributed across suggested categories summing exactly to `5,000,000 NGN`. |
| **UAT-BUD-02** | Edit auto-allocation & increase total | Increase Catering by `200,000 NGN`, then increase overall budget to `5,500,000 NGN`. | Remaining available funds recalculate immediately without error. |
| **UAT-BUD-03** | Manual allocation & overrun warning | Switch to manual mode, record actual expense exceeding category allocation. | Overrun indicator (Red `#D92D20`) appears on the category and Budget summary. |

### 3.4 Tasks, Checklists & Event Overview (`FR-TASK`, `FR-OVERVIEW`)
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| **UAT-TSK-01** | Suggested checklist & completion | Create event, view suggested tasks, add custom task, mark 1 task complete. | Completed count increments; Event Overview completion percentage updates immediately. |
| **UAT-OVR-01** | Integrated Overview & Timeline | Open Event Overview after adding budget, tasks, booking, and guests. | Countdown, upcoming deadlines, budget utilization, and RSVP stats match module records. |

### 3.5 Vendors, Bookings & Payment Tracking (`FR-VENDOR`, `FR-BOOK`)
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| **UAT-VND-01** | Vendor discovery & shortlist | Filter vendors by `Caterers` in `Lagos`, shortlist 2 vendors, record quotes. | Both appear in Event Shortlist with side-by-side quote comparison. |
| **UAT-PAY-01** | Booking & deposit balance | Create booking for `500,000 NGN`, record `150,000 NGN` deposit. | Outstanding balance shows `350,000 NGN`; payment appears in history. |
| **UAT-PAY-02** | Destructive action confirmation | Attempt to delete a payment record. | Confirmation modal appears before deletion; cancelling preserves the record. |

### 3.6 Guest Experience & Souvenirs (`FR-GUEST`, `FR-GIFT`)
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| **UAT-GST-01** | Guest list & RSVP tracking | Add 5 guests across `Family` and `VIP`, mark 3 `Attending`, 1 `Declined`. | Overview and Guest module reflect `3 Attending / 1 Declined / 1 Pending`. |
| **UAT-GFT-01** | Souvenir planning & budget link | Create souvenir plan based on guest count, set unit cost, mark `Ordered`. | Total souvenir cost reflects in budget tracking and Event Overview progress. |

### 3.7 Marketing Website
| ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| **UAT-WEB-01** | Early-access & store links | Submit early-access form on landing page; click App Store / Play Store links. | Submission persists in `early_access_leads` with confirmation message; store links resolve. |

---

## 4. Non-Functional & Device Matrix Verification

* **Device Matrix:** Test on at least:
  * Low/mid-range Android (e.g., Samsung Galaxy A14 / Tecno / Infinix, Android 12+).
  * Standard Android (Pixel / Android 14).
  * iOS (iPhone 12/13/15, iOS 16+).
* **Network Resilience:** Verify graceful loading states, error banners, and retry behavior under 3G / throttled and offline-to-online transitions.
* **Accessibility:** Verify readable font scaling, minimum 44x44pt touch targets, and non-color-only status indicators (icons + labels).

---

## 5. Exit Criteria for MVP Launch

1. 100% of Critical/High-priority UAT cases pass with zero P0 (blocker) or P1 (major) defects open.
2. API p95 response time < 300ms under simulated Beta load.
3. Zero workspace isolation or authentication security findings.
4. App Store and Google Play Store review checklists passed.

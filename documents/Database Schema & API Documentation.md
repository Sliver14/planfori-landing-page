# PLANFORI
## Database Schema & API Documentation

**Product:** Planfori  
**Version:** 1.0 (MVP Specification)  
**Database:** PostgreSQL 16  
**API Style:** RESTful JSON over HTTPS (`/api/v1`)  
**Authentication:** Bearer JWT (Access + Refresh Tokens)

---

## PART 1: DATABASE SCHEMA

### 1.1 Conventions

* **Primary Keys:** UUIDv4 (`uuid` type) for all domain entities.
* **Monetary Values:** Stored as `BIGINT` in minor currency units (e.g., Kobo for `NGN`, Pesewas for `GHS`) to prevent floating-point rounding errors.
* **Timestamps:** `TIMESTAMPTZ` in UTC (`created_at`, `updated_at`, and `deleted_at` for soft-deletable records).
* **Workspace Scoping:** Event child tables reference `event_id` with cascading or guarded integrity.

### 1.2 Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ EVENTS : owns
    USERS ||--o{ CLIENTS : manages
    USERS ||--o{ NOTIFICATIONS : receives
    CLIENTS ||--o{ EVENTS : "associated with"
    EVENT_CATEGORIES ||--o{ EVENTS : categorizes
    EVENTS ||--o{ BUDGET_CATEGORIES : has
    BUDGET_CATEGORIES ||--o{ EXPENSES : tracks
    EVENTS ||--o{ TASKS : contains
    EVENTS ||--o{ BOOKINGS : has
    VENDORS ||--o{ BOOKINGS : "booked in"
    BOOKINGS ||--o{ PAYMENTS : records
    EVENTS ||--o{ GUESTS : invites
    EVENTS ||--o{ SOUVENIRS : plans
    VENDORS ||--o{ SOUVENIRS : supplies
```

### 1.3 Core Tables Specification

#### `users`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | User identifier |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | Login email |
| `password_hash` | `VARCHAR(255)` | NOT NULL | Argon2id hash |
| `full_name` | `VARCHAR(150)` | NOT NULL | Display name |
| `phone` | `VARCHAR(30)` | NULL | Phone number |
| `account_type` | `VARCHAR(20)` | NOT NULL | `INDIVIDUAL`, `PLANNER`, `ADMIN` |
| `country_code` | `CHAR(2)` | NOT NULL, DEFAULT `'NG'` | `NG` or `GH` |
| `default_currency` | `CHAR(3)` | NOT NULL, DEFAULT `'NGN'` | `NGN` or `GHS` |
| `subscription_tier` | `VARCHAR(30)` | NOT NULL, DEFAULT `'STARTER'` | Current package/tier |
| `is_active` | `BOOLEAN` | NOT NULL, DEFAULT `true` | Account status |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | Last update timestamp |

#### `clients` *(Professional Planners)*
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Client identifier |
| `planner_id` | `UUID` | FK -> `users.id`, NOT NULL | Owning planner |
| `full_name` | `VARCHAR(150)` | NOT NULL | Client name |
| `email` | `VARCHAR(255)` | NULL | Client email |
| `phone` | `VARCHAR(30)` | NULL | Client phone |
| `notes` | `TEXT` | NULL | Internal planner notes |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `event_categories`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Category ID |
| `name` | `VARCHAR(100)` | UNIQUE, NOT NULL | e.g., Wedding, Traditional Wedding, Birthday, Burial |
| `slug` | `VARCHAR(100)` | UNIQUE, NOT NULL | URL/code identifier |
| `budget_template_json` | `JSONB` | NOT NULL | Default category % splits for auto-allocation |
| `checklist_template_json` | `JSONB` | NOT NULL | Default tasks & relative days-before-event |

#### `events`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Event ID |
| `owner_id` | `UUID` | FK -> `users.id`, NOT NULL | Individual or Planner |
| `client_id` | `UUID` | FK -> `clients.id`, NULL | Optional client link |
| `category_id` | `UUID` | FK -> `event_categories.id`, NOT NULL | Event category |
| `name` | `VARCHAR(200)` | NOT NULL | Event title |
| `description` | `TEXT` | NULL | Event summary |
| `event_date` | `DATE` | NOT NULL | Scheduled event date |
| `location` | `VARCHAR(255)` | NULL | City / venue area |
| `estimated_guests` | `INTEGER` | NOT NULL, DEFAULT `0` | Expected guest count |
| `total_budget` | `BIGINT` | NOT NULL, DEFAULT `0` | Overall budget (minor units) |
| `currency` | `CHAR(3)` | NOT NULL | `NGN` or `GHS` |
| `allocation_mode` | `VARCHAR(10)` | NOT NULL, DEFAULT `'AUTO'` | `AUTO` or `MANUAL` |
| `status` | `VARCHAR(20)` | NOT NULL, DEFAULT `'PLANNING'` | `PLANNING`, `ACTIVE`, `COMPLETED`, `ARCHIVED` |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `budget_categories`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Budget category ID |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `name` | `VARCHAR(100)` | NOT NULL | e.g., Venue, Catering, Souvenirs |
| `allocated_amount` | `BIGINT` | NOT NULL, DEFAULT `0` | Planned budget (minor units) |
| `is_custom` | `BOOLEAN` | NOT NULL, DEFAULT `false` | User-added vs template |
| `sort_order` | `INTEGER` | NOT NULL, DEFAULT `0` | Display order |

#### `expenses`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Expense ID |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `budget_category_id` | `UUID` | FK -> `budget_categories.id`, NOT NULL | Category |
| `title` | `VARCHAR(200)` | NOT NULL | Expense item description |
| `estimated_amount` | `BIGINT` | NOT NULL, DEFAULT `0` | Estimated cost |
| `actual_amount` | `BIGINT` | NOT NULL, DEFAULT `0` | Actual spent amount |
| `expense_date` | `DATE` | NULL | Date incurred |
| `notes` | `TEXT` | NULL | Optional notes |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `tasks`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Task ID |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `title` | `VARCHAR(255)` | NOT NULL | Task description |
| `due_date` | `DATE` | NULL | Deadline |
| `status` | `VARCHAR(20)` | NOT NULL, DEFAULT `'PENDING'` | `PENDING`, `IN_PROGRESS`, `COMPLETED` |
| `assigned_to` | `UUID` | FK -> `users.id`, NULL | Assignee (for planner teams) |
| `is_suggested` | `BOOLEAN` | NOT NULL, DEFAULT `false` | Generated from template |
| `completed_at` | `TIMESTAMPTZ` | NULL | Completion timestamp |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `vendors`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Vendor ID |
| `business_name` | `VARCHAR(200)` | NOT NULL | Vendor business name |
| `category` | `VARCHAR(80)` | NOT NULL | Venue, Caterer, Decorator, etc. |
| `description` | `TEXT` | NULL | Service overview |
| `country_code` | `CHAR(2)` | NOT NULL | `NG` or `GH` |
| `city` | `VARCHAR(100)` | NOT NULL | Primary city |
| `service_areas` | `TEXT[]` | NULL | Covered regions |
| `phone` | `VARCHAR(30)` | NULL | Contact phone |
| `email` | `VARCHAR(255)` | NULL | Contact email |
| `price_range_min` | `BIGINT` | NULL | Indicative minimum price |
| `price_range_max` | `BIGINT` | NULL | Indicative maximum price |
| `currency` | `CHAR(3)` | NOT NULL | `NGN` or `GHS` |
| `portfolio_urls` | `TEXT[]` | NULL | S3/R2 image URLs |
| `rating_avg` | `NUMERIC(3,2)` | DEFAULT `0.00` | Average rating |
| `is_promoted` | `BOOLEAN` | NOT NULL, DEFAULT `false` | Sponsored listing flag |
| `created_by_user_id` | `UUID` | FK -> `users.id`, NULL | Null for platform-curated; set for user-added |

#### `event_shortlisted_vendors`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Shortlist entry |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `vendor_id` | `UUID` | FK -> `vendors.id`, NOT NULL | Shortlisted vendor |
| `quoted_amount` | `BIGINT` | NULL | Recorded quotation |
| `notes` | `TEXT` | NULL | Comparison notes |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `bookings`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Booking ID |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `vendor_id` | `UUID` | FK -> `vendors.id`, NOT NULL | Booked vendor |
| `service_title` | `VARCHAR(200)` | NOT NULL | Agreed service |
| `agreed_amount` | `BIGINT` | NOT NULL | Total contract amount |
| `currency` | `CHAR(3)` | NOT NULL | `NGN` or `GHS` |
| `status` | `VARCHAR(20)` | NOT NULL, DEFAULT `'PENDING'` | `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED` |
| `payment_due_date` | `DATE` | NULL | Next payment deadline |
| `notes` | `TEXT` | NULL | Terms / deliverables |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `payments`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Payment record ID |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `booking_id` | `UUID` | FK -> `bookings.id`, NOT NULL | Linked booking |
| `amount` | `BIGINT` | NOT NULL | Recorded payment (minor units) |
| `payment_type` | `VARCHAR(20)` | NOT NULL | `DEPOSIT`, `INSTALLMENT`, `FINAL` |
| `payment_method` | `VARCHAR(50)` | NULL | Bank Transfer, Cash, Mobile Money |
| `paid_at` | `DATE` | NOT NULL | Date paid |
| `reference_note` | `VARCHAR(255)` | NULL | Receipt / transfer ref |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `guests`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Guest ID |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `full_name` | `VARCHAR(150)` | NOT NULL | Guest name |
| `group_name` | `VARCHAR(80)` | NULL | Family, VIP, Friends, Colleagues |
| `phone` | `VARCHAR(30)` | NULL | Contact phone |
| `email` | `VARCHAR(255)` | NULL | Contact email |
| `invitation_status` | `VARCHAR(20)` | NOT NULL, DEFAULT `'NOT_SENT'` | `NOT_SENT`, `SENT` |
| `rsvp_status` | `VARCHAR(20)` | NOT NULL, DEFAULT `'PENDING'` | `PENDING`, `ATTENDING`, `DECLINED` |
| `attended` | `BOOLEAN` | NOT NULL, DEFAULT `false` | Attendance check-in |
| `special_notes` | `TEXT` | NULL | Dietary / welcome / VIP notes |

#### `souvenirs`
| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | PK | Souvenir plan ID |
| `event_id` | `UUID` | FK -> `events.id`, NOT NULL | Parent event |
| `vendor_id` | `UUID` | FK -> `vendors.id`, NULL | Optional supplier |
| `item_name` | `VARCHAR(150)` | NOT NULL | Gift / souvenir item |
| `quantity` | `INTEGER` | NOT NULL, DEFAULT `0` | Planned quantity |
| `unit_cost` | `BIGINT` | NOT NULL, DEFAULT `0` | Cost per item |
| `total_budget` | `BIGINT` | NOT NULL, DEFAULT `0` | Allocated souvenir budget |
| `order_status` | `VARCHAR(20)` | NOT NULL, DEFAULT `'IDEA'` | `IDEA`, `ORDERED`, `IN_TRANSIT`, `DELIVERED` |

#### `notifications` & `early_access_leads`
* `notifications`: `id`, `user_id` (FK), `event_id` (nullable FK), `type`, `title`, `body`, `is_read`, `scheduled_for`, `sent_at`.
* `early_access_leads`: `id`, `full_name`, `email` (unique), `account_type`, `country_code`, `created_at` (used by the marketing landing page).

### 1.4 Key Indexes
* `CREATE INDEX idx_events_owner_status ON events(owner_id, status);`
* `CREATE INDEX idx_tasks_event_due ON tasks(event_id, status, due_date);`
* `CREATE INDEX idx_bookings_event ON bookings(event_id);`
* `CREATE INDEX idx_payments_booking ON payments(booking_id);`
* `CREATE INDEX idx_guests_event_rsvp ON guests(event_id, rsvp_status);`
* `CREATE INDEX idx_vendors_country_cat ON vendors(country_code, category, city);`

---

## PART 2: REST API SPECIFICATION

**Base URL:** `https://api.planfori.com/api/v1`  
**Content-Type:** `application/json`

### 2.1 Standard Response & Error Format

```json
{
  "success": true,
  "data": { },
  "meta": { "page": 1, "limit": 20, "total": 45 }
}
```

Error response (`4xx` / `5xx`):
```json
{
  "success": false,
  "error": {
    "code": "BUDGET_EXCEEDED",
    "message": "Category allocations exceed total event budget.",
    "details": []
  }
}
```

### 2.2 Endpoint Reference

#### Authentication & Profile
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register user (`email`, `password`, `full_name`, `account_type`, `country_code`) |
| `POST` | `/auth/login` | Authenticate and return `access_token` + `refresh_token` |
| `POST` | `/auth/refresh` | Rotate refresh token and issue new access token |
| `POST` | `/auth/forgot-password` | Trigger password reset email |
| `POST` | `/auth/reset-password` | Complete password reset with token |
| `GET` | `/users/me` | Get authenticated user profile |
| `PATCH` | `/users/me` | Update profile, country, or currency preferences |

#### Dashboard & Clients (Professional Planners)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/dashboard` | Aggregated summary (individual or planner view based on `account_type`) |
| `GET` | `/clients` | List planner's clients (paginated) |
| `POST` | `/clients` | Create a client profile |
| `GET` | `/clients/:clientId` | Get client details and associated events |
| `PATCH` | `/clients/:clientId` | Update client details |
| `DELETE` | `/clients/:clientId` | Remove client (blocked if active events exist unless archived) |

#### Events & Event Overview
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/events` | List user's events (filter by `status`, `client_id`) |
| `POST` | `/events` | Create event (triggers optional auto-budget & checklist generation) |
| `GET` | `/events/:eventId` | Get event workspace metadata |
| `PATCH` | `/events/:eventId` | Update event details, status, or overall budget |
| `DELETE` | `/events/:eventId` | Archive or soft-delete event |
| `GET` | `/events/:eventId/overview` | Combined timeline, countdown, milestones, and progress report |

#### Budget & Expenses
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/events/:eventId/budget` | Get budget summary, categories, remaining funds, and overruns |
| `POST` | `/events/:eventId/budget/auto-allocate` | Generate/reset suggested category allocations for event budget |
| `POST` | `/events/:eventId/budget/categories` | Add custom budget category |
| `PATCH` | `/events/:eventId/budget/categories/:catId` | Edit category allocation amount |
| `GET` | `/events/:eventId/expenses` | List expenses (filter by category) |
| `POST` | `/events/:eventId/expenses` | Record estimated or actual expense |
| `PATCH` | `/events/:eventId/expenses/:expId` | Update expense |
| `DELETE` | `/events/:eventId/expenses/:expId` | Delete expense |

#### Tasks & Checklists
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/events/:eventId/tasks` | List tasks (filter by `status`, `due_before`) |
| `POST` | `/events/:eventId/tasks` | Create custom task |
| `PATCH` | `/events/:eventId/tasks/:taskId` | Update task, toggle completion, or assign team member |
| `DELETE` | `/events/:eventId/tasks/:taskId` | Delete task |

#### Vendors, Shortlist, Bookings & Payments
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/vendors` | Search vendor directory (`country_code`, `category`, `city`, `q`) |
| `GET` | `/vendors/:vendorId` | Get vendor profile, portfolio, and reviews |
| `POST` | `/vendors` | Add custom/private vendor record |
| `GET` | `/events/:eventId/shortlist` | List shortlisted vendors for an event |
| `POST` | `/events/:eventId/shortlist` | Shortlist a vendor with optional quotation |
| `GET` | `/events/:eventId/bookings` | List event vendor bookings |
| `POST` | `/events/:eventId/bookings` | Create booking record (`vendor_id`, `agreed_amount`, `payment_due_date`) |
| `PATCH` | `/events/:eventId/bookings/:bookingId` | Update booking status or due date |
| `GET` | `/events/:eventId/payments` | List all payment records and outstanding balances |
| `POST` | `/events/:eventId/bookings/:bookingId/payments` | Record deposit, installment, or final payment |
| `DELETE` | `/events/:eventId/payments/:paymentId` | Delete payment record (requires confirmation in UI) |

#### Guest Experience & Souvenirs
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/events/:eventId/guests` | List guests + RSVP/attendance summary counts |
| `POST` | `/events/:eventId/guests` | Add guest |
| `PATCH` | `/events/:eventId/guests/:guestId` | Update guest info, RSVP, or attendance |
| `DELETE` | `/events/:eventId/guests/:guestId` | Remove guest |
| `GET` | `/events/:eventId/souvenirs` | List souvenir plans and budget totals |
| `POST` | `/events/:eventId/souvenirs` | Create souvenir plan |
| `PATCH` | `/events/:eventId/souvenirs/:souvenirId` | Update quantity, status, or supplier |

#### Notifications & Public Marketing
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/notifications` | List user notifications |
| `PATCH` | `/notifications/:id/read` | Mark notification as read |
| `POST` | `/public/early-access` | Submit early-access registration from marketing website |

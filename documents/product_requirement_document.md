# PLANFORI
## PRODUCT REQUIREMENTS DOCUMENT (PRD)

**Product:** Planfori  
**Tagline:** Every Event. Planned for You.  
**Document Type:** Product Requirements Document  
**Version:** 1.0  
**Product Stage:** Pre-development / MVP Definition  
**Initial Markets:** Nigeria and Ghana  
**Platforms:** Android and iOS Mobile Applications  
**Supporting Website:** Marketing and Application Download Landing Page

---

# 1. PRODUCT OVERVIEW

## 1.1 Product Summary

Planfori is an app-first digital event-planning and management platform designed to help individuals and professional event planners organize, manage and execute events from one place.

The platform provides an integrated environment for event creation, budget management, task planning, vendor discovery, booking management, payment tracking, guest experience management and event progress monitoring.

Individuals can create and manage multiple events under one account, while professional event planners can manage multiple clients, events and team activities through a dedicated professional workspace.

Planfori aims to simplify event planning by replacing fragmented processes involving WhatsApp conversations, spreadsheets, notebooks, phone calls and disconnected applications with one organized digital experience.

## 1.2 Product Vision

To become a trusted digital platform that makes planning and managing events easier for everyone.

## 1.3 Product Objectives

The primary objectives are to:

1. Simplify event planning and management.
2. Help users create and manage multiple events.
3. Provide flexible automated and manual budget allocation.
4. Help users organize tasks, deadlines and event milestones.
5. Make vendor discovery and coordination easier.
6. Provide better visibility into bookings and financial commitments.
7. Improve guest management and the overall guest experience.
8. Provide professional event planners with tools for managing clients and multiple events.
9. Build an adaptable platform initially serving Nigeria and Ghana.

## 1.4 Product Delivery

Planfori will consist of two primary digital touchpoints.

**Mobile Application**

The main product will be available on:
- Android — Google Play Store.
- iOS — Apple App Store.

All core event-management activities will take place within the mobile application.

**Marketing Website**

The website will serve as the official public-facing landing page.

It will provide:
- Product information.
- Product features and benefits.
- Individual and professional planner information.
- Pricing and subscription packages.
- Frequently asked questions.
- Early-access registration.
- Google Play Store download link.
- Apple App Store download link.

The website will not serve as the primary event-management application.

---

# 2. TARGET USERS AND USER ROLES

## 2.1 Individual User

An individual user is someone organizing personal, family or social events.

Examples include:
- Weddings.
- Traditional weddings.
- Engagement ceremonies.
- Birthdays.
- Bridal showers.
- Baby showers.
- Anniversaries.
- Graduation celebrations.
- Burials and memorial events.
- Religious celebrations.
- Family gatherings.

### Individual User Requirements

The individual user must be able to:

- Create an account.
- Create multiple events.
- Manage each event independently.
- Set event budgets.
- Allocate budgets automatically or manually.
- Manage tasks and deadlines.
- Discover and organize vendors.
- Track bookings and payments.
- Manage guests and invitations.
- Plan guest gifts and souvenirs.
- Monitor event timelines and progress.

## 2.2 Professional Event Planner

A professional event planner is an individual or business responsible for organizing events on behalf of clients.

### Professional Planner Requirements

The professional planner must be able to:

- Create a professional planner account.
- Manage multiple clients.
- Create multiple events for different clients.
- Maintain separate event workspaces.
- Create and manage client-specific budgets.
- Assign tasks and responsibilities.
- Manage vendors and bookings.
- Record payments and outstanding balances.
- Monitor multiple event timelines and progress.
- Collaborate with team members where supported by their subscription.

## 2.3 Platform Administrator

The platform administrator manages the overall Planfori platform.

Administrative capabilities should include:

- User management.
- Account status management.
- Event category management.
- Vendor category management.
- Vendor listing management.
- Subscription and package management.
- Platform configuration.
- Support and issue management.
- Basic platform analytics.

## 2.4 Vendor

Vendors provide services related to event planning.

Examples include:
- Venues.
- Caterers.
- Decorators.
- Photographers.
- Videographers.
- Makeup artists.
- Fashion designers.
- DJs and entertainers.
- MCs.
- Rental services.
- Transportation providers.
- Souvenir and gift suppliers.

Vendor-facing account functionality may be introduced as the vendor ecosystem develops.

---

# 3. FUNCTIONAL REQUIREMENTS

## MODULE 1: AUTHENTICATION AND USER ONBOARDING

### 3.1 Description

The authentication module allows users to register, sign in and establish their Planfori account.

### Functional Requirements

**FR-AUTH-001:** Users must be able to register using an email address.

**FR-AUTH-002:** Users must be able to authenticate securely.

**FR-AUTH-003:** Users must be able to recover their passwords.

**FR-AUTH-004:** Users must be able to select their account type:
- Individual.
- Professional Event Planner.

**FR-AUTH-005:** The application must provide an onboarding process based on the selected account type.

**FR-AUTH-006:** Users must be able to manage their profile information.

**FR-AUTH-007:** Users must be able to select their country of operation.

**FR-AUTH-008:** The application must support the relevant market currencies.

### Acceptance Criteria

- A user can successfully register and sign in.
- A user can select an account type.
- A user receives the appropriate onboarding experience.
- User information remains associated with the correct account.

---

## MODULE 2: DASHBOARD

### 3.2 Description

The dashboard provides a consolidated overview of the user's events and activities.

### Individual Dashboard

The dashboard should display:

- Total events created.
- Active events.
- Upcoming events.
- Recently accessed events.
- Event progress summaries.
- Upcoming tasks.
- Important reminders.

### Professional Planner Dashboard

The professional dashboard should display:

- Total clients.
- Total events.
- Active events.
- Upcoming events.
- Outstanding tasks.
- Upcoming deadlines.
- Payment records requiring attention.
- Recent activity.

### Functional Requirements

**FR-DASH-001:** Users must be able to view their events from the dashboard.

**FR-DASH-002:** Users must be able to access an event's dedicated workspace.

**FR-DASH-003:** The dashboard must distinguish between active, upcoming and completed events.

**FR-DASH-004:** The dashboard must display relevant reminders and outstanding activities.

**FR-DASH-005:** Professional planners must be able to view their client and event summaries.

### Acceptance Criteria

- Users see only events they are authorized to access.
- Dashboard information reflects the latest event records.
- Users can navigate from an event summary to its workspace.

---

## MODULE 3: EVENT CREATION AND MANAGEMENT

### 3.3 Description

This module allows users to create, configure and manage multiple events.

Every event must have its own dedicated workspace.

### Event Information

An event should contain:

- Event name.
- Event category.
- Event description.
- Event date.
- Event location.
- Estimated guest count.
- Estimated budget.
- Event status.
- Event owner.
- Creation date.

### Functional Requirements

**FR-EVENT-001:** Users must be able to create multiple events under one account.

**FR-EVENT-002:** Users must be able to select an event category.

**FR-EVENT-003:** Users must be able to edit event information.

**FR-EVENT-004:** Users must be able to archive or mark events as completed.

**FR-EVENT-005:** Users must be able to switch between their events.

**FR-EVENT-006:** Every event must have a separate workspace.

**FR-EVENT-007:** Event information must remain isolated from other events.

**FR-EVENT-008:** Professional planners must be able to associate events with specific clients.

### Acceptance Criteria

- An individual can create more than one event.
- Each event has a unique workspace.
- Updating one event does not modify another event.
- Professional planners can identify the client associated with each event.

---

## MODULE 4: BUDGET MANAGEMENT

### 3.4 Description

The budget module helps users establish, allocate and monitor event budgets.

It must support automated and manual allocation.

### Budget Categories

Suggested categories include:

- Venue.
- Catering.
- Decoration.
- Photography and videography.
- Attire.
- Entertainment.
- Transportation.
- Accommodation.
- Invitations.
- Guest gifts and souvenirs.
- Miscellaneous expenses.

### Automated Budget Allocation

When a user enters an overall event budget, Planfori should suggest how the funds can be distributed across relevant categories.

The allocation should be informed by the selected event category and configurable allocation rules.

Example:

A user creates a wedding event and enters an overall budget.

Planfori suggests allocations across venue, catering, decoration, photography, attire and other relevant categories.

The user reviews and accepts or modifies the suggested allocations.

### Manual Budget Allocation

Users must also be able to allocate their budget manually.

### Budget Functional Requirements

**FR-BUD-001:** Users must be able to set an overall event budget.

**FR-BUD-002:** Users must be able to select automated budget allocation.

**FR-BUD-003:** Users must be able to select manual budget allocation.

**FR-BUD-004:** The system must generate suggested allocations based on the event category and configured allocation rules.

**FR-BUD-005:** Users must be able to edit automatically generated allocations.

**FR-BUD-006:** Users must be able to create custom expense categories.

**FR-BUD-007:** Users must be able to increase or decrease category budgets.

**FR-BUD-008:** Users must be able to increase the overall event budget.

**FR-BUD-009:** The system must recalculate available and remaining budget amounts when allocations change.

**FR-BUD-010:** Users must be able to record estimated expenses.

**FR-BUD-011:** Users must be able to record actual expenses.

**FR-BUD-012:** The system must display estimated versus actual spending.

**FR-BUD-013:** The system must identify budget overruns.

**FR-BUD-014:** Users must be able to associate expenses with relevant categories.

**FR-BUD-015:** Users must be able to record deposits and outstanding balances.

### Acceptance Criteria

- A user can enter an overall event budget.
- The system can generate suggested category allocations.
- The user can edit the suggested amounts.
- The user can manually distribute the budget.
- Increasing the overall budget updates the available allocation.
- The system accurately calculates total allocations and remaining funds.
- Expenses are reflected in the appropriate categories.

---

## MODULE 5: TASK AND CHECKLIST MANAGEMENT

### 3.5 Description

The task management module helps users organize all activities required to prepare for an event.

### Functional Requirements

**FR-TASK-001:** The system must generate suggested tasks based on event category.

**FR-TASK-002:** The system must support custom task creation.

**FR-TASK-003:** Users must be able to set task deadlines.

**FR-TASK-004:** Users must be able to edit tasks.

**FR-TASK-005:** Users must be able to mark tasks as completed.

**FR-TASK-006:** Users must be able to identify outstanding tasks.

**FR-TASK-007:** Users must be able to assign responsibilities where supported.

**FR-TASK-008:** The system must provide reminders for upcoming deadlines.

**FR-TASK-009:** Professional planners must be able to assign tasks to team members.

### Acceptance Criteria

- Event-specific suggested tasks are available.
- Users can create custom tasks.
- Task completion updates event progress.
- Upcoming and overdue tasks can be identified.

---

## MODULE 6: VENDOR DISCOVERY AND MANAGEMENT

### 3.6 Description

The vendor module allows users to discover and organize service providers relevant to their events.

### Vendor Categories

- Venues.
- Caterers.
- Decorators.
- Photographers.
- Videographers.
- Makeup artists.
- Fashion designers.
- DJs and entertainers.
- MCs.
- Rental services.
- Transportation providers.
- Souvenir and gift suppliers.

### Vendor Information

A vendor profile may contain:

- Business name.
- Service category.
- Description.
- Location.
- Service areas.
- Contact details.
- Portfolio.
- Pricing information.
- Reviews and ratings.

### Functional Requirements

**FR-VENDOR-001:** Users must be able to browse vendor categories.

**FR-VENDOR-002:** Users must be able to search vendors.

**FR-VENDOR-003:** Users must be able to view vendor profiles.

**FR-VENDOR-004:** Users must be able to shortlist vendors.

**FR-VENDOR-005:** Users must be able to record vendor quotations.

**FR-VENDOR-006:** Users must be able to compare shortlisted vendors.

**FR-VENDOR-007:** Users must be able to associate vendors with specific events.

**FR-VENDOR-008:** Users must be able to record vendor contact and booking information.

### Acceptance Criteria

- Users can browse available vendor categories.
- Users can access vendor information.
- Users can shortlist vendors.
- Vendor information can be associated with the correct event.

---

## MODULE 7: BOOKING AND PAYMENT TRACKING

### 3.7 Description

This module helps users monitor vendor bookings and financial commitments.

It is intended for recording and tracking payment information rather than processing transactions directly.

### Functional Requirements

**FR-BOOK-001:** Users must be able to record vendor quotations.

**FR-BOOK-002:** Users must be able to create booking records.

**FR-BOOK-003:** Users must be able to update booking status.

**FR-BOOK-004:** Users must be able to record deposits.

**FR-BOOK-005:** Users must be able to record additional payments.

**FR-BOOK-006:** Users must be able to monitor outstanding balances.

**FR-BOOK-007:** Users must be able to set payment deadlines.

**FR-BOOK-008:** Users must be able to view payment history.

**FR-BOOK-009:** Payment records must be associated with the relevant event and vendor.

### Acceptance Criteria

- A user can create a vendor booking record.
- A user can record a deposit.
- The outstanding balance is calculated correctly.
- Users can view payment records associated with an event.

---

## MODULE 8: GUEST EXPERIENCE

### 3.8 Description

The Guest Experience module manages guest-related arrangements and helps users plan a more thoughtful experience for event attendees.

It includes guest lists, invitations, RSVPs, attendance and gifts or souvenirs.

### Guest Management

**FR-GUEST-001:** Users must be able to add guests.

**FR-GUEST-002:** Users must be able to edit guest information.

**FR-GUEST-003:** Users must be able to organize guests into categories.

**FR-GUEST-004:** Users must be able to record guest contact information.

**FR-GUEST-005:** Users must be able to track invitation status.

**FR-GUEST-006:** Users must be able to record RSVP responses.

**FR-GUEST-007:** Users must be able to monitor attendance.

### Guest Gifts and Souvenirs

**FR-GIFT-001:** Users must be able to create a souvenir plan.

**FR-GIFT-002:** Users must be able to record souvenir ideas.

**FR-GIFT-003:** Users must be able to set a souvenir budget.

**FR-GIFT-004:** Users must be able to estimate quantities based on guest count.

**FR-GIFT-005:** Users must be able to organize souvenir suppliers.

**FR-GIFT-006:** Users must be able to record souvenir orders.

**FR-GIFT-007:** Users must be able to monitor order and delivery status.

**FR-GIFT-008:** Souvenir expenses must be reflected in event budget records.

### Guest Experience Planning

The system should also support the organization of:

- Guest welcome arrangements.
- Special guest requirements.
- Guest-related activities.
- Seating arrangements in a future release.

### Acceptance Criteria

- Users can create and manage guest lists.
- Users can organize guests into groups.
- Users can create a souvenir plan.
- Souvenir quantities and expenses can be tracked.
- Guest-related information is isolated to the relevant event.

---

## MODULE 9: EVENT OVERVIEW, TIMELINE AND REPORTS

### 3.9 Description

The Event Overview module combines the previous timeline and reporting functionality into one integrated section.

It provides users with a consolidated view of event progress, schedules, financial performance and outstanding activities.

### Event Timeline Requirements

**FR-OVERVIEW-001:** The system must display event milestones.

**FR-OVERVIEW-002:** The system must display upcoming activities.

**FR-OVERVIEW-003:** The system must display task deadlines.

**FR-OVERVIEW-004:** The system must display booking deadlines.

**FR-OVERVIEW-005:** The system must display payment deadlines.

**FR-OVERVIEW-006:** The system must display an event countdown.

### Reporting Requirements

**FR-OVERVIEW-007:** The system must calculate overall event completion.

**FR-OVERVIEW-008:** The system must display completed and outstanding tasks.

**FR-OVERVIEW-009:** The system must display budget allocation and utilization.

**FR-OVERVIEW-010:** The system must compare estimated and actual expenses.

**FR-OVERVIEW-011:** The system must display vendor booking status.

**FR-OVERVIEW-012:** The system must display outstanding payments.

**FR-OVERVIEW-013:** The system must display guest RSVP statistics.

**FR-OVERVIEW-014:** The system must display souvenir planning progress.

### Acceptance Criteria

- Users can view event milestones and upcoming deadlines.
- Users can see overall event progress.
- Budget information is consistent with the budget module.
- Task completion is reflected in event progress.
- Guest and souvenir information is reflected in the overview.

---

## MODULE 10: PROFESSIONAL PLANNER WORKSPACE

### 3.10 Description

The Professional Planner Workspace provides event management capabilities for professional event planners.

### Functional Requirements

**FR-PLANNER-001:** Professional planners must be able to create client profiles.

**FR-PLANNER-002:** Professional planners must be able to associate events with clients.

**FR-PLANNER-003:** Professional planners must be able to manage multiple events.

**FR-PLANNER-004:** Each client event must have a separate workspace.

**FR-PLANNER-005:** Professional planners must be able to manage client-specific budgets.

**FR-PLANNER-006:** Professional planners must be able to manage event vendors.

**FR-PLANNER-007:** Professional planners must be able to manage tasks and deadlines.

**FR-PLANNER-008:** Professional planners must be able to track client payment records.

**FR-PLANNER-009:** Professional planners must be able to view consolidated event progress.

**FR-PLANNER-010:** Team task assignment and collaboration must be supported according to the applicable product tier.

### Acceptance Criteria

- A professional planner can create multiple client profiles.
- A planner can create multiple events for different clients.
- Event data remains separated between clients.
- The planner can monitor the status of each event.

---

# 4. APPLICATION NAVIGATION AND INFORMATION ARCHITECTURE

## 4.1 Individual Application Navigation

The proposed primary navigation is:

1. Dashboard.
2. My Events.
3. Vendors.
4. Notifications.
5. Profile and Settings.

Within each event workspace:

- Event Overview.
- Budget.
- Tasks.
- Vendors.
- Bookings.
- Payments.
- Guest Experience.

## 4.2 Professional Planner Navigation

The professional planner experience should include:

1. Dashboard.
2. Clients.
3. My Events.
4. Vendors.
5. Notifications.
6. Profile and Settings.

Within each client event workspace, the planner should access the same event-management modules.

The professional dashboard should provide a consolidated view across clients and events.

---

# 5. NON-FUNCTIONAL REQUIREMENTS

## 5.1 Security

- User authentication must be secure.
- User information must be protected.
- Event information must be isolated by account and authorized access.
- Professional planner client data must not be accessible to unauthorized users.
- Sensitive information must be handled securely.

## 5.2 Performance

- Core screens should load efficiently.
- Dashboard information should be retrieved without unnecessary delays.
- The application should handle multiple events per account.
- Common user actions should provide clear feedback.

## 5.3 Usability

- The interface must be mobile-first.
- Navigation must be intuitive.
- Event information must be clearly organized.
- Budget figures must be easy to understand.
- Important deadlines and outstanding tasks must be visible.

## 5.4 Scalability

The architecture should support:

- Increasing numbers of users.
- Multiple events per user.
- Multiple clients per professional planner.
- Growing vendor records.
- Additional countries and currencies.
- Future application capabilities.

## 5.5 Reliability

- Users should not lose saved event information.
- Data updates should remain consistent across modules.
- Failed operations should provide meaningful feedback.
- Appropriate backup and recovery procedures should be implemented.

## 5.6 Localization

The platform should initially support Nigeria and Ghana.

It should accommodate:

- Relevant local currencies.
- Country-specific vendor information.
- Regional event categories and traditions.
- Local date and time conventions.
- Country-specific pricing.

---

# 6. MVP SCOPE AND RELEASE PRIORITIES

The MVP should establish the core event-management experience before introducing more advanced marketplace and collaboration capabilities.

## Phase 1 — Core Application

**Priority: Essential**

- Authentication and onboarding.
- Individual and professional account types.
- Dashboard.
- Multiple event creation.
- Event workspaces.
- Automated budget allocation.
- Manual budget allocation.
- Budget adjustments.
- Expense tracking.
- Event checklists.
- Task management.
- Combined event overview, timeline and reports.

## Phase 2 — Event Coordination

**Priority: High**

- Vendor information and discovery.
- Vendor shortlisting.
- Booking management.
- Payment records.
- Guest management.
- Basic souvenir planning.
- Event reminders.

## Phase 3 — Professional and Marketplace Expansion

**Priority: Later Release**

- Advanced client management.
- Team collaboration.
- Client portals.
- Full vendor marketplace.
- Advanced vendor profiles.
- Advanced guest invitation and RSVP automation.
- Advanced souvenir discovery.
- Advanced reporting.
- AI-powered planning recommendations.
- Automated vendor matching.

Direct payment processing may be evaluated separately in a future release.

---

# 7. BUSINESS MODEL REQUIREMENTS

Planfori will explore the following revenue streams:

## 7.1 Individual Event Packages

Users may purchase access to planning features for individual events.

Proposed tiers:

- Starter.
- Premium.
- Concierge.

## 7.2 Professional Planner Subscriptions

Professional planners may subscribe monthly or annually.

Subscription limits and benefits may be based on:

- Active events.
- Clients.
- Team members.
- Advanced features.
- Collaboration capabilities.

## 7.3 Vendor Subscriptions and Listings

Vendors may pay for:

- Business profiles.
- Enhanced listings.
- Portfolio presentation.
- Lead management.
- Business analytics.

Promoted listings must be clearly identified.

**Excluded revenue model:** Transaction commissions and transaction-based revenue are not part of the proposed business model.

Pricing remains subject to market validation.

---

# 8. ANALYTICS AND PRODUCT SUCCESS METRICS

The platform should monitor the following metrics:

- Total registered users.
- Individual versus professional accounts.
- Events created.
- Average events per individual account.
- Budget setup completion.
- Automated versus manual allocation usage.
- Task creation and completion.
- Active events.
- Vendor enquiries.
- Booking records created.
- Guest lists created.
- Souvenir plans created.
- Weekly and monthly active users.
- User retention.
- Paid package conversion.
- Professional planner subscription retention.

The primary early success indicator is whether users consistently return to Planfori to manage their events.

---

# 9. ASSUMPTIONS AND DEPENDENCIES

The following assumptions guide the initial product requirements:

1. Planfori will launch as a mobile application for Android and iOS.
2. The public website will primarily serve marketing and application download purposes.
3. Individual users can manage multiple events.
4. Professional planners will have a dedicated workspace.
5. Every event will have an independent workspace.
6. Budget allocation will support both automated and manual methods.
7. Automated allocations will remain editable.
8. Reports and timelines will be presented in one integrated module.
9. Guest Experience will include gifts and souvenirs.
10. Payment functionality in the initial scope will focus on tracking and recording rather than direct transaction processing.
11. Transaction commissions will not be part of the proposed business model.
12. Initial target markets will be Nigeria and Ghana.

---

# 10. OUT OF SCOPE FOR THE INITIAL MVP

Unless specifically prioritized during development planning, the following are outside the initial MVP:

- Full payment gateway functionality.
- Automated vendor payments.
- Advanced AI-powered planning.
- Automated vendor matching.
- Complete vendor marketplace operations.
- Advanced seating chart management.
- Advanced invitation distribution.
- Full client self-service portals.
- Dedicated vendor mobile applications.
- Advanced multi-user team collaboration.

These may be introduced in subsequent releases.

---

# 11. OPEN PRODUCT DECISIONS

The following items require further product decisions before implementation:

1. Final subscription packages and pricing.
2. Exact permissions for professional planner teams.
3. Whether individual event packages allow multiple active events.
4. Budget allocation rules for each event category.
5. Whether automated allocation will initially use fixed recommendations or more advanced intelligence.
6. Vendor listing verification and review processes.
7. Souvenir supplier discovery and management workflow.
8. Notification channels and reminder preferences.
9. Whether professional planners can share event progress with clients in the MVP.
10. Final application technology and architecture.

---

# 12. DEFINITION OF MVP SUCCESS

The initial release will be considered successful when:

- Users can register and establish their accounts.
- Individuals can create and manage multiple events.
- Professional planners can organize multiple client events.
- Each event has a dedicated workspace.
- Users can establish budgets through automated or manual allocation.
- Users can edit allocations and monitor spending.
- Users can organize tasks and deadlines.
- Users can manage vendor information and bookings.
- Users can record payment commitments.
- Users can organize guests and basic souvenir plans.
- Users can view event timelines and progress reports.
- Event information remains secure and properly separated.

---

# 13. CONCLUSION

Planfori is designed to become a comprehensive digital event-planning and management platform.

Its primary value lies in bringing the essential activities involved in organizing an event into one structured experience.

The product will serve both individuals planning their own events and professional planners managing events for clients.

The first release will focus on the core planning experience: event creation, budget management, task organization, vendor coordination, guest experience and event progress monitoring.

Future releases will expand the platform's marketplace, collaboration, automation and intelligence capabilities.

**PLANFORI**

*Every Event. Planned for You.*

From the first idea to the event day, everything in one place.
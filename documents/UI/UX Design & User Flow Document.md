# PLANFORI
## UI/UX DESIGN & USER FLOW DOCUMENT

**Document Version:** 1.0  
**Product:** Planfori  
**Tagline:** Every Event. Planned for You.  
**Platforms:** Android and iOS  
**Initial Markets:** Nigeria and Ghana  
**Document Status:** Pre-Development  
**Design Direction:** Premium, modern, intuitive, and user-friendly.

---

# 1. INTRODUCTION

## 1.1 Purpose

This document defines the user interface structure, user experience principles, screen requirements, navigation patterns, and user flows for Planfori.

It serves as a design reference for UI/UX designers, frontend developers, backend developers, and product stakeholders.

The objective is to ensure that Planfori provides a consistent and intuitive experience for individuals planning personal events and professional event planners managing multiple clients and events.

## 1.2 Product Design Philosophy

Planfori should make event planning feel organized, manageable, and less overwhelming.

The interface should communicate three things:

1. **Clarity:** Users should easily understand what needs to be done.
2. **Control:** Users should have visibility into budgets, tasks, vendors, bookings, and progress.
3. **Confidence:** Users should feel that their events are organized and progressing toward successful execution.

The experience should prioritize the event workspace as the central environment for all planning activities.

## 1.3 Primary User Types

### Individual Users

People planning personal or family events, such as weddings, birthdays, anniversaries, and other occasions.

Their primary needs are:
- Creating events.
- Organizing event budgets.
- Tracking planning activities.
- Managing vendors.
- Coordinating guests.
- Monitoring progress.

### Professional Event Planners

Professionals managing events on behalf of different clients.

Their primary needs are:
- Managing multiple clients.
- Managing multiple events.
- Monitoring event budgets.
- Assigning tasks.
- Coordinating vendors.
- Tracking bookings and payments.
- Monitoring progress across events.

---

# 2. VISUAL DESIGN DIRECTION

## 2.1 Brand Personality

Planfori should communicate:

- Premium quality.
- Organization.
- Simplicity.
- Reliability.
- Modern technology.
- Celebration and excitement.

The application should feel professional enough for event planners while remaining friendly and accessible to individuals.

## 2.2 Recommended Color Palette

| Color | Hex Code | Usage |
|---|---|---|
| Deep Navy | #17243A | Primary brand color, navigation, headings |
| Orange | #F28C45 | Primary actions and highlights |
| Cream | #FFF8F0 | Backgrounds and soft surfaces |
| White | #FFFFFF | Cards and content surfaces |
| Green | #36A875 | Successful states and completed tasks |
| Light Grey | #F2F4F7 | Secondary backgrounds |
| Dark Grey | #475467 | Body text |
| Red | #D92D20 | Errors and overdue warnings |

The final palette should be validated through contrast and accessibility testing.

## 2.3 Typography

Recommended typography:

- Primary font: Inter.
- Headings: Semi-bold or Bold.
- Body text: Regular.
- Supporting information: Regular or Medium.
- Buttons: Medium or Semi-bold.

Typography should remain readable across supported mobile screen sizes.

## 2.4 Component Style

The interface should use:

- Rounded cards.
- Clear visual hierarchy.
- Consistent spacing.
- Simple line icons.
- Clearly distinguishable buttons.
- Progress indicators.
- Readable financial summaries.
- Minimal decorative elements.
- Consistent form controls.

Avoid overcrowding screens with too much information.

## 2.5 Design Principles

1. Important information should be visible without unnecessary navigation.
2. Each event should have a clearly identifiable workspace.
3. Financial information should be easy to understand.
4. Primary actions should be easy to locate.
5. Users should receive immediate feedback after important actions.
6. Empty states should explain what users can do next.
7. The interface should remain consistent across individual and professional experiences.

---

# 3. APPLICATION INFORMATION ARCHITECTURE

Planfori will use one mobile application with different dashboard experiences depending on the user's account type.

## 3.1 Individual User Navigation

The primary bottom navigation should contain:

1. Dashboard.
2. My Events.
3. Vendors.
4. Notifications.
5. Profile.

## 3.2 Professional Planner Navigation

The professional planner experience should contain:

1. Dashboard.
2. Clients.
3. My Events.
4. Vendors.
5. Profile.

Notifications should remain accessible from the dashboard or a persistent notification icon.

## 3.3 Event Workspace Navigation

When a user opens an event, the application should transition into that event's dedicated workspace.

The event workspace should provide access to:

1. Event Overview.
2. Budget.
3. Tasks.
4. Vendors.
5. Bookings.
6. Payments.
7. Guest Experience.

The event name should remain visible throughout the workspace.

Users should have a clear way to return to their main dashboard or event list.

---

# 4. SCREEN-BY-SCREEN UI/UX SPECIFICATION

## 4.1 Splash Screen

**Purpose:** Introduce the Planfori brand while the application initializes.

### UI Elements
- Planfori logo.
- Tagline: Every Event. Planned for You.
- Brand background.
- Loading indicator where necessary.

### Behavior
- Check authentication status.
- Identify whether the user has completed onboarding.
- Redirect authenticated users to their dashboard.
- Redirect unauthenticated users to the welcome screen.

## 4.2 Welcome Screen

**Purpose:** Introduce the platform to new users.

### UI Elements
- Planfori logo.
- Headline: Plan Your Events Without the Stress.
- Supporting text explaining the platform.
- Primary button: Get Started.
- Secondary button: Log In.
- Optional introductory illustration.

### User Actions
- Get Started → Account Registration.
- Log In → Login Screen.

## 4.3 Account Registration Screen

**Purpose:** Allow new users to create accounts.

### UI Elements
- Full Name.
- Email Address.
- Phone Number, where required.
- Password.
- Confirm Password.
- Terms and Privacy Policy acceptance.
- Create Account button.
- Existing account login link.

### Validation
- Required fields must be completed.
- Email must be valid.
- Password must satisfy security requirements.
- Password confirmation must match.

## 4.4 Account Type Selection

**Purpose:** Determine the user's primary Planfori experience.

### UI Elements

Two selection cards:

**Individual**
- Description: Plan your personal and family events with ease.
- Icon or illustration.
- Select button.

**Professional Event Planner**
- Description: Manage clients, organize events, and coordinate your planning business.
- Icon or illustration.
- Select button.

### Behavior
- Selected account type determines the initial dashboard.
- The system saves the user's account type.
- Professional planners proceed through any additional relevant profile setup.

## 4.5 Login Screen

### UI Elements
- Email or supported login identifier.
- Password.
- Show/hide password.
- Remember me, where supported.
- Forgot Password.
- Login button.
- Create Account link.

### Behavior
Successful login redirects users to the appropriate dashboard.

## 4.6 Password Recovery Screen

### UI Elements
- Email address.
- Send Recovery Link button.
- Confirmation message.
- Return to Login link.

### Behavior
The system sends an account recovery instruction through the configured recovery channel.

## 4.7 Individual Dashboard

**Purpose:** Give individual users an overview of all their events.

### Screen Layout

**Header**
- Greeting: Good morning, [First Name].
- Profile avatar.
- Notification icon.

**Overview Cards**
- Total Events.
- Active Events.
- Upcoming Events.
- Completed Events.

**Upcoming Event Section**
- Event name.
- Event date.
- Countdown.
- Event progress percentage.
- View Event button.

**Upcoming Tasks**
- Task name.
- Event name.
- Due date.
- Completion status.

**Quick Actions**
- Create New Event.
- View All Events.
- Explore Vendors.

**Empty State**

When the user has no events:

Headline: Your Next Big Event Starts Here.

Description: Create your first event and let Planfori help you organize every detail.

Button: Create My First Event.

## 4.8 Professional Planner Dashboard

**Purpose:** Provide a consolidated view of the planner's business activities.

### Screen Layout

**Header**
- Greeting.
- Profile avatar.
- Notifications.

**Summary Cards**
- Total Clients.
- Active Events.
- Upcoming Events.
- Outstanding Payments.

**Active Events**
Each event card should display:
- Event name.
- Client name.
- Event date.
- Event progress.
- Budget status.
- View Workspace button.

**Upcoming Activities**
- Pending tasks.
- Important deadlines.
- Upcoming payments.

**Quick Actions**
- Add New Client.
- Create Event.
- View All Events.

## 4.9 My Events Screen

**Purpose:** Display all events associated with the user.

### UI Elements
- Screen title: My Events.
- Search.
- Event category filter.
- Event status filter.
- Sort options.
- Create Event button.

### Event Card Information
- Event name.
- Event category.
- Event date.
- Event location.
- Budget.
- Progress indicator.
- Status.

### User Actions
- Open event.
- Edit event.
- Archive event.
- Mark event as completed.
- Create another event.

Each event card should clearly identify the event to prevent users from confusing different workspaces.

## 4.10 Create Event Screen

**Purpose:** Collect the information required to initialize an event workspace.

### Fields
- Event Name.
- Event Category.
- Event Description.
- Event Date.
- Event Location.
- Country.
- Estimated Guest Count.
- Estimated Budget.
- Currency.

### Actions
- Create Event.
- Cancel.

### Behavior
After successful creation:
1. Save the event.
2. Initialize the event workspace.
3. Create relevant default planning categories.
4. Generate applicable suggested checklist items.
5. Navigate to the Event Overview.

## 4.11 Event Overview Screen

**Purpose:** Serve as the central control panel for an individual event.

This is one of the most important screens in Planfori.

### Screen Layout

**Event Header**
- Event name.
- Event category.
- Event date.
- Location.
- Countdown.
- Edit Event button.

**Progress Section**
- Overall progress percentage.
- Completed tasks.
- Outstanding tasks.
- Progress visualization.

**Budget Summary**
- Total Budget.
- Allocated Budget.
- Actual Expenses.
- Remaining Budget.
- Budget utilization indicator.

**Planning Activities**
- Upcoming milestones.
- Upcoming deadlines.
- Outstanding tasks.

**Vendor and Booking Summary**
- Number of shortlisted vendors.
- Confirmed bookings.
- Pending bookings.

**Payment Summary**
- Total recorded payments.
- Outstanding balances.
- Upcoming payment deadlines.

**Guest Experience**
- Total guests.
- Confirmed RSVPs.
- Pending responses.

**Souvenir Progress**
- Planned souvenirs.
- Orders in progress.
- Delivery status.

**Quick Actions**
- Manage Budget.
- Add Task.
- Add Vendor.
- Record Payment.
- Manage Guests.

The screen should prioritize the most important information and allow users to navigate to detailed modules.

## 4.12 Budget Screen

**Purpose:** Help users manage event finances.

### Main Sections

**Budget Header**
- Total Event Budget.
- Edit Budget button.

**Budget Allocation**
Display expense categories as cards or a structured list.

Each category should show:
- Category name.
- Allocated amount.
- Actual amount spent.
- Remaining amount.
- Utilization percentage.

**Suggested Allocation**
When a budget is first created:
- Display suggested allocations.
- Explain that the suggestions are adjustable.
- Allow users to accept or edit them.

**Expense Tracking**
- Add Expense.
- Expense Description.
- Category.
- Estimated Amount.
- Actual Amount.
- Date.
- Notes.

**Budget Actions**
- Increase Total Budget.
- Adjust Category Allocation.
- Add Category.
- Edit Expense.
- Delete Expense.

### Important UX Requirement

The application must clearly distinguish:
- Budget allocated.
- Amount committed or expected.
- Amount actually paid or spent.
- Outstanding payment balance.

These values should not be treated as interchangeable.

## 4.13 Tasks Screen

**Purpose:** Organize and track event-planning activities.

### UI Elements
- Task completion summary.
- Progress bar.
- All Tasks.
- Pending.
- Completed.
- Overdue.
- Add Task button.

### Task Card
- Task title.
- Description.
- Deadline.
- Related category.
- Assigned person, where applicable.
- Status.

### Task Creation
Fields:
- Task Title.
- Description.
- Due Date.
- Category.
- Assigned Person, where supported.
- Priority.
- Reminder.

### Actions
- Mark Complete.
- Edit Task.
- Delete Task.

## 4.14 Vendors Screen

**Purpose:** Help users discover and organize event vendors.

### Main Sections
- Search bar.
- Vendor categories.
- Recommended vendors, where available.
- Recently viewed vendors.
- Shortlisted vendors.

### Vendor Categories
- Venues.
- Catering.
- Decoration.
- Photography.
- Videography.
- Makeup.
- Fashion.
- Entertainment.
- Transportation.
- Rentals.
- Souvenirs.

### Vendor Card
- Vendor name.
- Business image or logo.
- Category.
- Location or service area.
- Pricing information, where available.
- Rating, where verified reviews exist.
- View Profile button.
- Shortlist action.

### Vendor Profile Screen
- Business name.
- Description.
- Portfolio.
- Services.
- Location.
- Contact details.
- Pricing information.
- Reviews, where available.
- Enquire button.
- Add to Shortlist button.

## 4.15 Bookings Screen

**Purpose:** Manage vendor booking arrangements.

### UI Elements
- Total Bookings.
- Confirmed.
- Pending.
- Completed.
- Cancelled.

### Booking Card
- Vendor name.
- Event name.
- Service category.
- Agreed amount.
- Booking date.
- Booking status.

### Booking Details
- Vendor information.
- Quotation.
- Agreed amount.
- Booking date.
- Service date.
- Notes.
- Related payment records.

### Actions
- Add Booking.
- Update Booking.
- Change Status.
- View Payment History.

## 4.16 Payments Screen

**Purpose:** Track financial commitments and payments.

### Summary
- Total Agreed Amount.
- Total Paid.
- Outstanding Balance.
- Upcoming Payment Deadlines.

### Payment Records
Each record should display:
- Vendor or expense name.
- Payment amount.
- Payment date.
- Payment type.
- Payment reference.
- Related booking or expense.

### Record Payment Screen
Fields:
- Select Booking or Expense.
- Payment Amount.
- Payment Date.
- Payment Method.
- Reference.
- Notes.

The system shall support recording deposits and subsequent payments.

## 4.17 Guest Experience Screen

**Purpose:** Manage guest-related activities.

### Main Sections
- Guest Overview.
- Guest List.
- Guest Groups.
- Invitations.
- RSVP.
- Attendance.
- Souvenirs and Gifts.

### Guest Card
- Guest name.
- Contact information.
- Group/category.
- Invitation status.
- RSVP status.
- Attendance status.

### Guest Actions
- Add Guest.
- Edit Guest.
- Remove Guest.
- Assign Group.
- Update RSVP.
- Record Attendance.

### Souvenir and Gift Planning

The souvenir section should include:
- Souvenir name.
- Description.
- Quantity required.
- Estimated cost.
- Actual cost.
- Supplier.
- Order status.
- Delivery status.

The interface should make it easy to understand how souvenir quantities relate to the estimated guest count.

## 4.18 Clients Screen

**Purpose:** Allow professional planners to manage clients.

### UI Elements
- Client search.
- Add Client button.
- Client list.
- Active clients.
- Completed client projects.

### Client Card
- Client name.
- Contact information.
- Number of events.
- Active events.
- Most recent event.

### Client Details Screen
- Client information.
- Associated events.
- Event history.
- Notes.
- Contact actions.

### Actions
- Add Client.
- Edit Client.
- View Client Events.
- Create Event for Client.

## 4.19 Notifications Screen

**Purpose:** Centralize important reminders and updates.

### Notification Categories
- Task Reminders.
- Overdue Tasks.
- Payment Reminders.
- Event Milestones.
- Booking Updates.
- Platform Notifications.

### Notification Card
- Notification title.
- Description.
- Related event.
- Date and time.
- Read/unread status.

Tapping a notification should open the relevant event or record.

## 4.20 Profile and Settings Screen

### User Information
- Full Name.
- Email.
- Phone Number.
- Profile Image.
- Account Type.
- Country.

### Settings
- Edit Profile.
- Change Password.
- Notification Preferences.
- Currency and Locale Preferences.
- Subscription and Plans.
- Privacy Settings.
- Help and Support.
- Terms and Privacy Policy.
- Log Out.
- Delete Account.

---

# 5. USER FLOW DOCUMENTATION

## 5.1 New User Registration Flow

**Objective:** Allow a new user to create an account and access the application.

1. User opens Planfori.
2. Splash screen appears.
3. User is directed to the Welcome Screen.
4. User selects Get Started.
5. Registration screen appears.
6. User enters registration information.
7. User submits the registration form.
8. System validates the information.
9. Account is created.
10. User proceeds to Account Type Selection.
11. User selects Individual or Professional Event Planner.
12. User completes relevant onboarding.
13. User is redirected to the appropriate dashboard.

**Alternative flows:**
- Invalid registration details → Display validation errors.
- Existing email → Display account-exists message.
- Network failure → Display retry option.
- Existing user → Redirect to Login.

## 5.2 Returning User Login Flow

1. User opens the application.
2. System checks authentication status.
3. Unauthenticated user sees the Welcome Screen.
4. User selects Log In.
5. User enters login credentials.
6. System validates credentials.
7. Successful authentication redirects to the appropriate dashboard.

**Alternative flow:** Invalid credentials display an understandable error message.

## 5.3 Individual Event Creation Flow

**Objective:** Allow an individual to create an event and initialize its workspace.

1. User opens Dashboard.
2. User selects Create New Event.
3. Create Event screen appears.
4. User enters event details.
5. User selects event category.
6. User enters event date and location.
7. User enters estimated guest count.
8. User enters estimated budget.
9. User selects Create Event.
10. System validates the information.
11. Event is created.
12. Event workspace is initialized.
13. Applicable budget categories and checklist suggestions are generated.
14. User is redirected to Event Overview.

## 5.4 Multiple Event Management Flow

**Objective:** Allow an individual to manage multiple events independently.

1. User opens My Events.
2. System displays all events belonging to the user.
3. User selects an event.
4. The selected event workspace opens.
5. User performs planning activities.
6. User returns to My Events.
7. User selects another event.
8. The second event workspace opens independently.

The application must preserve the correct event context throughout navigation.

## 5.5 Budget Setup Flow

**Objective:** Allow a user to configure an event budget.

1. User opens an event workspace.
2. User selects Budget.
3. User enters or updates the total event budget.
4. System identifies the event category.
5. System retrieves the applicable budget allocation rules.
6. System generates suggested category allocations.
7. User reviews the suggestions.
8. User accepts the allocation or edits individual categories.
9. System validates the allocation.
10. Budget configuration is saved.
11. Budget summary is updated.
12. User can begin recording expenses.

**Alternative flow:**
- User chooses manual allocation.
- User creates or edits categories.
- System recalculates totals and remaining budget.

## 5.6 Expense Recording Flow

1. User opens Budget.
2. User selects Add Expense.
3. User enters expense details.
4. User selects an expense category.
5. User enters estimated and/or actual amount.
6. User saves the expense.
7. System updates the category summary.
8. System updates the overall event budget.
9. Event Overview reflects the new financial information.

## 5.7 Task Management Flow

1. User opens Tasks.
2. User views suggested checklists.
3. User selects Add Task or a suggested task.
4. User enters task information.
5. User sets a deadline.
6. User saves the task.
7. Task appears in the task list.
8. User marks the task as completed when finished.
9. System updates task completion statistics.
10. Event Overview reflects the updated progress.

## 5.8 Vendor Discovery and Booking Flow

1. User opens Vendors.
2. User selects a vendor category.
3. User searches or browses vendors.
4. User opens a vendor profile.
5. User reviews vendor information.
6. User shortlists the vendor.
7. User makes an enquiry outside or through the supported platform contact mechanism.
8. User agrees on service terms with the vendor.
9. User opens the event's Bookings section.
10. User records the booking.
11. System saves the booking against the event.
12. Booking appears in the Event Overview.

The system shall not imply that a vendor is officially booked merely because the user has shortlisted or viewed the vendor.

## 5.9 Payment Tracking Flow

1. User opens an event's Payments section.
2. User selects Record Payment.
3. User selects the relevant booking or expense.
4. User enters payment information.
5. User saves the record.
6. System updates the payment history.
7. System recalculates the outstanding balance where applicable.
8. Budget and Event Overview summaries are updated.

## 5.10 Guest Management Flow

1. User opens Guest Experience.
2. User selects Guest List.
3. User selects Add Guest.
4. User enters guest information.
5. User assigns a group or category.
6. User saves the guest.
7. Guest appears in the list.
8. User updates invitation and RSVP information as responses arrive.
9. User records attendance when applicable.
10. Guest summary updates automatically.

## 5.11 Souvenir Planning Flow

1. User opens Guest Experience.
2. User selects Souvenirs and Gifts.
3. User selects Add Souvenir.
4. User enters souvenir details.
5. User specifies quantity.
6. System may suggest a quantity based on guest count.
7. User enters estimated cost.
8. User selects or records a supplier.
9. User records the order.
10. User updates order and delivery status.
11. Relevant expenses are reflected in the event budget.

## 5.12 Professional Planner Client Management Flow

1. Professional planner opens Dashboard.
2. Planner selects Clients.
3. Planner selects Add Client.
4. Planner enters client information.
5. Planner saves the client.
6. Client appears in the client list.
7. Planner opens the client profile.
8. Planner selects Create Event.
9. Planner enters event details.
10. System associates the event with the selected client.
11. Event workspace is initialized.
12. Planner manages the event independently.

## 5.13 Professional Planner Multiple Event Flow

1. Planner opens My Events.
2. System displays events associated with the planner.
3. Planner filters by client, date, or status where supported.
4. Planner opens an event.
5. Planner manages its budget, tasks, vendors, bookings, and payments.
6. Planner returns to the event list.
7. Planner opens another event.
8. The selected event workspace loads independently.

## 5.14 Notification Interaction Flow

1. System generates a relevant notification.
2. Notification appears in the application.
3. User opens Notifications.
4. User selects a notification.
5. System identifies the related event or record.
6. User is redirected to the relevant screen.
7. Notification is marked as read according to the notification behavior.

---

# 6. HIGH-LEVEL USER FLOW DIAGRAMS

## 6.1 Registration and Onboarding

```mermaid
flowchart TD
    A[Open Planfori] --> B[Welcome Screen]
    B --> C[Get Started]
    C --> D[Registration]
    D --> E{Valid Details?}
    E -- No --> D
    E -- Yes --> F[Create Account]
    F --> G[Select Account Type]
    G --> H{Account Type}
    H -- Individual --> I[Individual Onboarding]
    H -- Professional --> J[Planner Onboarding]
    I --> K[Individual Dashboard]
    J --> L[Professional Dashboard]
```

## 6.2 Individual Event Management

```mermaid
flowchart TD
    A[Individual Dashboard] --> B[My Events]
    B --> C[Create Event]
    C --> D[Enter Event Details]
    D --> E[Initialize Workspace]
    E --> F[Event Overview]
    F --> G[Budget]
    F --> H[Tasks]
    F --> I[Vendors]
    F --> J[Bookings]
    F --> K[Payments]
    F --> L[Guest Experience]
    G --> F
    H --> F
    I --> F
    J --> F
    K --> F
    L --> F
```

## 6.3 Professional Planner Management

```mermaid
flowchart TD
    A[Planner Dashboard] --> B[Clients]
    B --> C[Add or Select Client]
    C --> D[Client Profile]
    D --> E[Create Event]
    E --> F[Event Workspace]
    F --> G[Budget Management]
    F --> H[Task Management]
    F --> I[Vendor Management]
    F --> J[Booking and Payments]
    F --> K[Guest Experience]
    F --> L[Event Overview]
    L --> A
```

---

# 7. KEY UX INTERACTION REQUIREMENTS

## 7.1 Event Context

The selected event must remain identifiable throughout the event workspace.

The user should always be able to determine:
- Which event is open.
- Which event's budget is being viewed.
- Which event a task belongs to.
- Which event a booking or payment relates to.

## 7.2 Budget Interaction

When a user changes an allocation, the system should immediately show the impact on:
- Total allocated budget.
- Remaining unallocated budget.
- Category allocation.
- Overall budget utilization.

The system should clearly communicate when allocations exceed the available budget.

## 7.3 Task Interaction

Completing a task should update:
- Task completion count.
- Outstanding task count.
- Event task progress.
- Event Overview.

## 7.4 Empty States

Every major module should have a helpful empty state.

Examples:

**No Events:** Create your first event to get started.

**No Tasks:** Add your first task or start with a suggested checklist.

**No Vendors:** Explore vendors or add a vendor manually.

**No Guests:** Start building your guest list.

**No Bookings:** Your confirmed vendor arrangements will appear here.

**No Payments:** Record your first payment to start tracking event expenses.

## 7.5 Confirmation and Error States

Important operations should provide feedback.

Examples:
- Event created successfully.
- Budget updated.
- Task completed.
- Vendor added to shortlist.
- Booking saved.
- Payment recorded.
- Guest added.

Destructive operations such as deleting an event or payment record should require confirmation.

## 7.6 Loading States

The application should use appropriate loading indicators when:
- Loading dashboards.
- Fetching event information.
- Loading vendor listings.
- Saving forms.
- Updating financial records.

---

# 8. RESPONSIVE AND ACCESSIBILITY REQUIREMENTS

Although Planfori is mobile-first, its public website and future administrative interface should support different screen sizes.

The mobile application should:

- Support commonly used Android and iOS screen dimensions.
- Maintain readable text sizes.
- Use touch-friendly controls.
- Avoid overcrowded layouts.
- Provide sufficient color contrast.
- Use icons alongside text where clarity is important.
- Support appropriate screen-reader labels.
- Avoid communicating status through color alone.

---

# 9. DESIGN SYSTEM REQUIREMENTS

The design team should create reusable components for:

- Buttons.
- Input fields.
- Dropdowns.
- Date pickers.
- Search fields.
- Event cards.
- Client cards.
- Vendor cards.
- Task cards.
- Budget cards.
- Payment records.
- Status indicators.
- Progress bars.
- Bottom navigation.
- Modals and confirmation dialogs.
- Empty states.
- Notification cards.

Components should support consistent visual behavior across all screens.

---

# 10. DESIGN DELIVERABLES

The UI/UX design phase should produce the following deliverables:

| Deliverable | Description |
|---|---|
| User Personas | Profiles of individual users and professional planners. |
| Information Architecture | Structure of application screens and modules. |
| User Flow Diagrams | Visual representation of major user journeys. |
| Low-Fidelity Wireframes | Structural layouts of the main screens. |
| High-Fidelity Designs | Final visual designs for mobile screens. |
| Design System | Colors, typography, spacing, icons, and reusable components. |
| Interactive Prototype | Clickable demonstration of major user journeys. |
| Developer Handoff | Design specifications, assets, states, and interaction details. |

## 10.1 Recommended Design Sequence

1. Define user personas.
2. Finalize application information architecture.
3. Design registration and onboarding.
4. Design individual dashboard.
5. Design professional planner dashboard.
6. Design My Events and Create Event.
7. Design Event Overview.
8. Design Budget and Tasks.
9. Design Vendors, Bookings, and Payments.
10. Design Guest Experience.
11. Design Clients and Professional Planner workflows.
12. Design Notifications and Settings.
13. Create the design system.
14. Build the interactive prototype.
15. Conduct usability testing.
16. Prepare developer handoff.

---

# 11. MVP UI/UX PRIORITY

The following screens should be designed first.

**Priority 1 — Core Experience**
- Splash Screen.
- Welcome Screen.
- Registration.
- Login.
- Account Type Selection.
- Individual Dashboard.
- Professional Planner Dashboard.
- My Events.
- Create Event.
- Event Overview.
- Budget.
- Tasks.

**Priority 2 — Event Coordination**
- Vendors.
- Vendor Profile.
- Bookings.
- Payments.
- Guest Experience.
- Souvenir Planning.
- Notifications.

**Priority 3 — Professional Expansion**
- Clients.
- Client Profile.
- Advanced Planner Dashboard.
- Team Collaboration.
- Client Progress Sharing.

---

# 12. FINAL DESIGN OBJECTIVE

The Planfori experience should make users feel that every aspect of their event is organized in one place.

The most important design decision is to make the **Event Workspace** the center of the application.

Rather than presenting budgeting, vendors, tasks, guests, and payments as disconnected features, Planfori should make them feel like interconnected parts of one event.

An individual should be able to manage several personal events without confusion.

A professional planner should be able to manage multiple clients and events without mixing their information.

Every screen should contribute to one central promise:

**Every Event. Planned for You.**

**END OF DOCUMENT**

**Document Version:** 1.0  
**Product:** Planfori
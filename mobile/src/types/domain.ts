export type AccountType = "INDIVIDUAL" | "PLANNER";
export type CountryCode = "NG" | "GH";
export type CurrencyCode = "NGN" | "GHS";

export type EventCategorySlug =
  | "wedding"
  | "traditional_wedding"
  | "birthday"
  | "engagement"
  | "shower"
  | "burial"
  | "corporate";

export type EventStatus = "PLANNING" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
export type AllocationMode = "AUTO" | "MANUAL";
export type TaskStatus = "PENDING" | "COMPLETED";
export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type PaymentType = "DEPOSIT" | "INSTALLMENT" | "FINAL";
export type InvitationStatus = "NOT_SENT" | "SENT";
export type RsvpStatus = "PENDING" | "ATTENDING" | "DECLINED";
export type SouvenirStatus = "IDEA" | "ORDERED" | "IN_TRANSIT" | "DELIVERED";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  accountType: AccountType;
  countryCode: CountryCode;
  defaultCurrency: CurrencyCode;
  subscriptionTier: "STARTER" | "PREMIUM" | "CONCIERGE";
}

export interface Client {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  notes?: string;
}

export interface EventItem {
  id: string;
  ownerId: string;
  clientId?: string;
  categorySlug: EventCategorySlug;
  categoryLabel: string;
  name: string;
  description: string;
  eventDate: string;
  location: string;
  estimatedGuests: number;
  totalBudget: number;
  currency: CurrencyCode;
  allocationMode: AllocationMode;
  status: EventStatus;
}

export interface BudgetCategory {
  id: string;
  eventId: string;
  name: string;
  allocatedAmount: number;
  isCustom: boolean;
}

export interface ExpenseItem {
  id: string;
  eventId: string;
  categoryId: string;
  title: string;
  estimatedAmount: number;
  actualAmount: number;
  expenseDate: string;
}

export interface TaskItem {
  id: string;
  eventId: string;
  title: string;
  dueDate: string;
  status: TaskStatus;
  assignedTo?: string;
  isSuggested: boolean;
}

export interface Vendor {
  id: string;
  businessName: string;
  category: string;
  description: string;
  countryCode: CountryCode;
  city: string;
  serviceAreas: string[];
  phone: string;
  priceRangeMin: number;
  priceRangeMax: number;
  currency: CurrencyCode;
  rating: number;
  isCustom?: boolean;
}

export interface ShortlistItem {
  id: string;
  eventId: string;
  vendorId: string;
  quotedAmount?: number;
  notes?: string;
}

export interface Booking {
  id: string;
  eventId: string;
  vendorId: string;
  vendorName: string;
  serviceTitle: string;
  agreedAmount: number;
  currency: CurrencyCode;
  status: BookingStatus;
  paymentDueDate?: string;
}

export interface PaymentRecord {
  id: string;
  eventId: string;
  bookingId: string;
  amount: number;
  paymentType: PaymentType;
  paymentMethod: string;
  paidAt: string;
  referenceNote?: string;
}

export interface Guest {
  id: string;
  eventId: string;
  fullName: string;
  groupName: string;
  phone: string;
  invitationStatus: InvitationStatus;
  rsvpStatus: RsvpStatus;
  attended: boolean;
  specialNotes?: string;
}

export interface SouvenirPlan {
  id: string;
  eventId: string;
  itemName: string;
  supplierName: string;
  quantity: number;
  unitCost: number;
  totalBudget: number;
  orderStatus: SouvenirStatus;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  dateLabel: string;
  isRead: boolean;
}

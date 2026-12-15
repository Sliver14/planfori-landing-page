import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

export const earlyAccessSignups = pgTable("early_access_signups", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  country: text("country").notNull(),
  audience: text("audience").notNull(),
  eventType: text("event_type"),
  packageInterest: text("package_interest").notNull(),
  priceIntent: text("price_intent").notNull(),
  updatesOptIn: boolean("updates_opt_in").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  passwordHash: text("password_hash"),
  authProvider: text("auth_provider").notNull().default("email"),
  providerAccountId: text("provider_account_id"),
  accountType: text("account_type").notNull().default("ind"),
  country: text("country").notNull().default("NG"),
  plan: text("plan").notNull().default("premium"),
  planStatus: text("plan_status").notNull().default("trialing"),
  trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
  paystackReference: text("paystack_reference"),
  planUpdatedAt: timestamp("plan_updated_at", { withTimezone: true }),
  resetTokenHash: text("reset_token_hash"),
  resetTokenExpiresAt: timestamp("reset_token_expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientEventId: integer("client_event_id").notNull().default(1),
  ownerEmail: text("owner_email").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  eventDate: text("event_date").notNull(),
  location: text("location").notNull(),
  guestCount: integer("guest_count").notNull().default(100),
  budget: integer("budget").notNull().default(0),
  mode: text("mode").notNull().default("auto"),
  clientName: text("client_name"),
  done: boolean("done").notNull().default(false),
  subdomain: text("subdomain").notNull().unique(),
  allocJson: jsonb("alloc_json").$type<Record<string, number>>().notNull().default({}),
  expensesJson: jsonb("expenses_json").$type<{ cat: string; amt: number; note: string }[]>().notNull().default([]),
  vendorsJson: jsonb("vendors_json").$type<unknown[]>().notNull().default([]),
  tasksJson: jsonb("tasks_json").$type<{ id: string; t: string; due: string; done: boolean }[]>().notNull().default([]),
  souvenirsJson: jsonb("souvenirs_json").$type<{ unit: number; state: string }>().notNull().default({ unit: 0, state: "Idea" }),
  giftAccountJson: jsonb("gift_account_json").$type<{
    bankName: string
    accountNumber: string
    accountName: string
    paymentNote?: string
  }>(),
  websiteJson: jsonb("website_json").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
})

export const guests = pgTable("guests", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  groupName: text("group_name").notNull().default("Family"),
  email: text("email"),
  rsvp: text("rsvp").notNull().default("Pending"),
  invited: boolean("invited").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const registryItems = pgTable("registry_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  clientItemId: text("client_item_id"),
  name: text("name").notNull(),
  targetPrice: integer("target_price").notNull().default(0),
  note: text("note").notNull().default("Gift"),
  imageUrl: text("image_url"),
  storageKey: text("storage_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const giftContributions = pgTable("gift_contributions", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  registryItemId: uuid("registry_item_id").references(() => registryItems.id, {
    onDelete: "set null",
  }),
  clientItemId: text("client_item_id"),
  itemName: text("item_name").notNull(),
  giverName: text("giver_name").notNull(),
  amount: integer("amount").notNull(),
  message: text("message"),
  method: text("method").notNull().default("Bank Transfer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const galleryPhotos = pgTable("gallery_photos", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  storageKey: text("storage_key"),
  uploadedBy: text("uploaded_by").notNull().default("Guest"),
  caption: text("caption"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const vendorListings = pgTable("vendor_listings", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerEmail: text("owner_email").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull().default("Decoration"),
  location: text("location").notNull().default("Lagos"),
  basePrice: integer("base_price").notNull().default(0),
  bio: text("bio").notNull().default(""),
  phone: text("phone").default(""),
  worksJson: jsonb("works_json").$type<unknown[]>().notNull().default([]),
  souvenirsJson: jsonb("souvenirs_json").$type<unknown[]>().notNull().default([]),
  reviewsJson: jsonb("reviews_json").$type<unknown[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

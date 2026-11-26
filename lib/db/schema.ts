import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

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

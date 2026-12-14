import { desc, eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import {
  events,
  galleryPhotos,
  giftContributions,
  guests,
  registryItems,
  users,
} from "@/lib/db/schema"

export interface SerializedEvent {
  id: number
  dbId?: string
  name: string
  cat: string
  date: string
  loc: string
  guests: number
  budget: number
  mode: "auto" | "manual"
  client: string | null
  done?: boolean
  alloc: Record<string, number>
  exp: { cat: string; amt: number; note: string }[]
  vend: unknown[]
  gl: { n: string; g: string; r: "Pending" | "Yes" | "No"; email?: string; invited?: boolean }[]
  souv: { unit: number; state: string }
  registry: { id: string; name: string; price: number; note: string; imageUrl?: string }[]
  giftAccount?: {
    bankName: string
    accountNumber: string
    accountName: string
    paymentNote?: string
  }
  giftContributions?: {
    id: string
    itemId?: string
    itemName: string
    giverName: string
    amount: number
    message?: string
    method: string
    date: string
  }[]
  galleryPhotos?: {
    id: string
    url: string
    storageKey?: string
    uploadedBy: string
    caption?: string
    date: string
  }[]
  website: Record<string, unknown>
  tasks: { id: string; t: string; due: string; done: boolean }[]
}

export async function findEventBySlug(slug: string): Promise<SerializedEvent | null> {
  if (!isDatabaseConfigured()) return null
  const db = getDb()
  const cleanSlug = slug.trim().toLowerCase()
  const [evt] = await db.select().from(events).where(eq(events.subdomain, cleanSlug)).limit(1)
  if (!evt) return null

  return hydrateEventRecord(evt)
}

export async function listEventsByOwner(ownerEmail: string): Promise<SerializedEvent[]> {
  if (!isDatabaseConfigured()) return []
  const db = getDb()
  const rows = await db
    .select()
    .from(events)
    .where(eq(events.ownerEmail, ownerEmail.trim().toLowerCase()))
    .orderBy(desc(events.updatedAt))

  return Promise.all(rows.map(hydrateEventRecord))
}

async function hydrateEventRecord(evt: typeof events.$inferSelect): Promise<SerializedEvent> {
  const db = getDb()
  const [guestRows, regRows, contribRows, photoRows] = await Promise.all([
    db.select().from(guests).where(eq(guests.eventId, evt.id)),
    db.select().from(registryItems).where(eq(registryItems.eventId, evt.id)),
    db
      .select()
      .from(giftContributions)
      .where(eq(giftContributions.eventId, evt.id))
      .orderBy(desc(giftContributions.createdAt)),
    db
      .select()
      .from(galleryPhotos)
      .where(eq(galleryPhotos.eventId, evt.id))
      .orderBy(desc(galleryPhotos.createdAt)),
  ])

  return {
    id: evt.clientEventId,
    dbId: evt.id,
    name: evt.name,
    cat: evt.category,
    date: evt.eventDate,
    loc: evt.location,
    guests: evt.guestCount,
    budget: evt.budget,
    mode: evt.mode === "manual" ? "manual" : "auto",
    client: evt.clientName,
    done: evt.done,
    alloc: evt.allocJson ?? {},
    exp: evt.expensesJson ?? [],
    vend: evt.vendorsJson ?? [],
    tasks: evt.tasksJson ?? [],
    souv: evt.souvenirsJson ?? { unit: 0, state: "Idea" },
    giftAccount: evt.giftAccountJson ?? undefined,
    website: evt.websiteJson ?? {},
    gl: guestRows.map((g) => ({
      n: g.name,
      g: g.groupName,
      r: (g.rsvp === "Yes" || g.rsvp === "No" ? g.rsvp : "Pending") as "Pending" | "Yes" | "No",
      email: g.email ?? undefined,
      invited: g.invited,
    })),
    registry: regRows.map((r) => ({
      id: r.clientItemId || r.id,
      name: r.name,
      price: r.targetPrice,
      note: r.note,
      imageUrl: r.imageUrl ?? undefined,
    })),
    giftContributions: contribRows.map((c) => ({
      id: c.id,
      itemId: c.clientItemId ?? c.registryItemId ?? undefined,
      itemName: c.itemName,
      giverName: c.giverName,
      amount: c.amount,
      message: c.message ?? undefined,
      method: c.method,
      date: c.createdAt.toISOString().slice(0, 10),
    })),
    galleryPhotos: photoRows.map((p) => ({
      id: p.id,
      url: p.url,
      storageKey: p.storageKey ?? undefined,
      uploadedBy: p.uploadedBy,
      caption: p.caption ?? undefined,
      date: p.createdAt.toISOString().slice(0, 10),
    })),
  }
}

export async function upsertEventFromClient(params: {
  ownerEmail: string
  country: string
  accountType: string
  event: SerializedEvent
}) {
  const db = getDb()
  const email = params.ownerEmail.trim().toLowerCase() || "demo@planfori.com"
  const ev = params.event
  const rawSub = typeof ev.website?.subdomain === "string" ? ev.website.subdomain : ev.name
  const subdomain =
    rawSub
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "") || `event-${ev.id}`

  await db
    .insert(users)
    .values({
      email,
      accountType: params.accountType === "pro" ? "pro" : "ind",
      country: params.country === "GH" ? "GH" : "NG",
    })
    .onConflictDoNothing({ target: users.email })

  let resolvedSubdomain = subdomain
  const [existing] = await db
    .select()
    .from(events)
    .where(eq(events.subdomain, resolvedSubdomain))
    .limit(1)

  let eventUuid: string

  if (existing && existing.ownerEmail === email) {
    eventUuid = existing.id
    await db
      .update(events)
      .set({
        name: ev.name,
        category: ev.cat,
        eventDate: ev.date,
        location: ev.loc,
        guestCount: ev.guests,
        budget: ev.budget,
        mode: ev.mode,
        clientName: ev.client,
        done: Boolean(ev.done),
        allocJson: ev.alloc,
        expensesJson: ev.exp,
        vendorsJson: ev.vend,
        tasksJson: ev.tasks,
        souvenirsJson: ev.souv,
        giftAccountJson: ev.giftAccount ?? null,
        websiteJson: ev.website,
        updatedAt: new Date(),
      })
      .where(eq(events.id, eventUuid))
  } else {
    if (existing && existing.ownerEmail !== email) {
      resolvedSubdomain = `${subdomain}-${Date.now().toString(36)}`
    }
    const [inserted] = await db
      .insert(events)
      .values({
        clientEventId: ev.id,
        ownerEmail: email,
        name: ev.name,
        category: ev.cat,
        eventDate: ev.date,
        location: ev.loc,
        guestCount: ev.guests,
        budget: ev.budget,
        mode: ev.mode,
        clientName: ev.client,
        done: Boolean(ev.done),
        subdomain: resolvedSubdomain,
        allocJson: ev.alloc,
        expensesJson: ev.exp,
        vendorsJson: ev.vend,
        tasksJson: ev.tasks,
        souvenirsJson: ev.souv,
        giftAccountJson: ev.giftAccount ?? null,
        websiteJson: ev.website,
      })
      .returning({ id: events.id })
    eventUuid = inserted.id
  }

  // Sync guests
  await db.delete(guests).where(eq(guests.eventId, eventUuid))
  if (ev.gl.length > 0) {
    await db.insert(guests).values(
      ev.gl.map((g) => ({
        eventId: eventUuid,
        name: g.n,
        groupName: g.g || "Family",
        email: g.email ?? null,
        rsvp: g.r || "Pending",
        invited: Boolean(g.invited),
      }))
    )
  }

  // Sync registry items
  await db.delete(registryItems).where(eq(registryItems.eventId, eventUuid))
  if (ev.registry.length > 0) {
    await db.insert(registryItems).values(
      ev.registry.map((r) => ({
        eventId: eventUuid,
        clientItemId: r.id,
        name: r.name,
        targetPrice: Math.round(r.price || 0),
        note: r.note || "Gift",
        imageUrl: r.imageUrl ?? null,
      }))
    )
  }

  return { eventId: eventUuid, subdomain }
}

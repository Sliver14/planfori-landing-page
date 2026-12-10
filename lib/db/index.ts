import { neon } from "@neondatabase/serverless"
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http"
import * as schema from "./schema"

const globalForDb = globalThis as unknown as {
  neonDb?: NeonHttpDatabase<typeof schema>
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0)
}

export function getDb(): NeonHttpDatabase<typeof schema> {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_URL is not configured.")
  }
  if (!globalForDb.neonDb) {
    const sql = neon(process.env.DATABASE_URL!)
    globalForDb.neonDb = drizzle(sql, { schema })
  }
  return globalForDb.neonDb
}

// Lazy proxy so existing callers importing `db` keep working without failing at module load
export const db = new Proxy({} as NeonHttpDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    const instance = getDb()
    const value = Reflect.get(instance, prop, receiver)
    return typeof value === "function" ? value.bind(instance) : value
  },
})

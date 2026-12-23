import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"

export const tokenBlacklist = sqliteTable("token_blacklist", {
    id: text("id").primaryKey(),
    tokenId: text("token_id").notNull().unique(),
    expiresAt: integer("expires_at").notNull(),
})
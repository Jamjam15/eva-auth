import { sqliteTable, text } from "drizzle-orm/sqlite-core"

export const users = sqliteTable("users", {
    id: text("id").primaryKey(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    email: text("email").notNull().unique(),
    password: text("password").notNull(),
})
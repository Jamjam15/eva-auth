import { createMiddleware } from "hono/factory"
import { jwtVerify } from "jose"
import type { Env } from "../types"
import { createDb } from "../db"
import { tokenBlacklist } from "../schema/tokenBlacklist"
import { eq } from "drizzle-orm"

export const authMiddleware = createMiddleware<Env>(async (c, next) => {
        const authHeader = c.req.header("Authorization")

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return c.json({
                message: "Unauthorized: Missing token"
            }, 401)
        }

        const token = authHeader.slice(7)

        try {
            const secret = new TextEncoder().encode(c.env.JWT_SECRET)

            const { payload } = await jwtVerify(token, secret)

            if (!payload.jti || !payload.sub || typeof payload.exp !== "number") {
                return c.json({
                    message: "Unauthorized: Invalid token"
                }, 401)
            }

            const db = createDb(c.env.auth_db)

            const revokedToken = await db
                .select()
                .from(tokenBlacklist)
                .where(eq(tokenBlacklist.tokenId, payload.jti))
                .get()

            if (revokedToken) {
                return c.json({
                    message: "Unauthorized: Token has been revoked"
                }, 401)
            }

            c.set("userId", payload.sub)
            c.set("tokenId", payload.jti)
            c.set("expiresAt", payload.exp)

            await next()
        } catch {
            return c.json({
                message: "Unauthorized: Invalid or expired token"
            }, 401)
        }
    }   
)
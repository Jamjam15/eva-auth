import { Hono } from "hono"
import { createDb } from "./db/index"
import { sql, eq } from "drizzle-orm"
import { signupSchema, loginSchema } from "./db/validators/auth"
import { users } from "./schema/users"
import { hash, compare } from "bcryptjs"
import { SignJWT } from "jose"
import { authMiddleware } from "./middleware/auth"
import type { Env } from "./types"
import { tokenBlacklist } from "./schema/tokenBlacklist"

const app = new Hono<Env>()

app.get("/", async (c) => {
  try {
    const db = createDb(c.env.auth_db)

    await db.run(sql`SELECT 1`)

    return c.json({
      message: "API and database connected!"
    })
  } catch (error) {
    console.error(error)

    return c.json({
      message: "Database connection failed"
    }, 500)
  }
})

app.post("/auth/signup", async (c) => {
  const body = await c.req.json()

  const result = signupSchema.safeParse(body)

  if (!result.success) {
    return c.json({
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors
    }, 400)
  }

  const db = createDb(c.env.auth_db)

  const existingUser = await db.select().from(users).where(eq(users.email, result.data.email)).get()

  if (existingUser) {
    return c.json({
      message: "Email is already registered"
    }, 409)
  }

  const hashedPassword = await hash(result.data.password, 10)
  const userId = crypto.randomUUID()

  await db.insert(users).values({
    id: userId,
    firstName: result.data.firstName,
    lastName: result.data.lastName,
    email: result.data.email,
    password: hashedPassword
  })


  return c.json({
    message: "User registered successfully",
    user: {
      id: userId,
      firstName: result.data.firstName,
      lastName: result.data.lastName,
      email: result.data.email
    }
  }, 201)
})

app.post("/auth/login", async (c) => {
  const body = await c.req.json()

  const result = loginSchema.safeParse(body)
  
  if (!result.success) {
    return c.json({
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors
    }, 400)
  }

  const db = createDb(c.env.auth_db)

  const user = await db.select().from(users).where(eq(users.email, result.data.email)).get()

  if (!user) {
    return c.json({
      message: "Invalid email or password"
    }, 401)
  }

  const isPasswordValid = await compare(
    result.data.password,
    user.password
  )

  if (!isPasswordValid) {
    return c.json({
      message: "Invalid email or password"
    }, 401)
  }

  const secret = new TextEncoder().encode(c.env.JWT_SECRET)

  const token = await new SignJWT({})
  .setProtectedHeader({ alg: "HS256" })
  .setSubject(user.id)
  .setIssuedAt()
  .setExpirationTime("1h")
  .setJti(crypto.randomUUID())
  .sign(secret)

  return c.json({
    message: "Login successful",
    accessToken: token,
    tokenType: "Bearer",
    expiresIn: "1h",
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    }
  }, 200)
})

app.get("/auth/me", authMiddleware, async (c) => {
  const db = createDb(c.env.auth_db)

  const userId = c.get("userId")

  const user = await db
  .select({
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email
  })
  .from(users)
  .where(eq(users.id, userId))
  .get()

  if (!user) {
    return c.json({
      message: "User not found"
    }, 404)
  }

  return c.json({
    message: "User retrieved successfully",
    user
  }, 200)

})  

app.get("/dashboard", authMiddleware, async (c) => {
  return c.json({
    message: "Welcome to your dashboard!"
  })
})

app.post("/auth/logout", authMiddleware, async (c) => {
  const db = createDb(c.env.auth_db)

  const tokenId = c.get("tokenId")
  const expiresAt = c.get("expiresAt")

  await db.insert(tokenBlacklist).values({
    id: crypto.randomUUID(),
    tokenId,
    expiresAt
  })

  return c.json({
    message: "Logged out successfully"
  }, 200)
})


export default app
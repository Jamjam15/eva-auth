import { Hono } from 'hono'
import { z } from 'zod'

const app = new Hono()

const passwordSchema = z.string().min(8)
const emailSchema = z.string().trim().transform((email) => email.toLowerCase())
const userSchema = z.object({
  id: z.number().int().positive(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: emailSchema,
  password: passwordSchema,
})


app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.post('/auth/register', async (c) => {
  const body = await c.req.json()
  const result = userSchema.safeParse(body)
  const email = emailSchema.safeParse(body.email)

}

export default app

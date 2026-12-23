export type Env = {
    Bindings: {
        auth_db: D1Database
        JWT_SECRET: string
    }
    Variables: {
        userId: string,
        tokenId: string,
        expiresAt: number
    }
}
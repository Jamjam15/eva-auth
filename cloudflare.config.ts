import { bindings,defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'eva-auth',
    compatibilityDate: '2026-12-16',
    entrypoint,
    env: {
      auth_db: bindings.d1({
        id: '31c6c134-0180-4d52-a959-6757c19b7a93',
        name: 'auth-db',
      }),
        JWT_SECRET: bindings.secret(),
    },
  },
})

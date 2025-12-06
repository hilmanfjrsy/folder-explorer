import type { Config } from 'drizzle-kit'

export default {
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 
      'postgresql://folder_explorer:folder_explorer_password@localhost:5432/folder_explorer_db',
  },
} satisfies Config


export const env = {
  DATABASE_URL: process.env.DATABASE_URL || 
    'postgresql://folder_explorer:folder_explorer_password@localhost:5432/folder_explorer_db',
  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
} as const


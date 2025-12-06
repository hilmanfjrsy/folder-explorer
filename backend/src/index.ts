import { Elysia } from 'elysia'
import { cors } from '@elysiajs/cors'
import { folderRouter } from './modules/folders'
import { fileRouter } from './modules/files'
import { env } from './config/env'

const app = new Elysia()
  .use(cors())
  .get('/', () => ({ message: 'Folder Explorer API', version: '1.0.0' }))
  .use(folderRouter)
  .use(fileRouter)
  .onError(({ code, error }) => {
    if (code === 'VALIDATION') {
      return { message: (error as Error).message, code }
    }
    return { message: (error as Error).message }
  })
  .listen(env.PORT)

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
)


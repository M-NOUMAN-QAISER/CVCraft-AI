import express from 'express'
import { userRoute } from './user/userRoute.js'
import { aiFeedbackRoute } from './ai/aiFeedbackRoute.js'
import { googleAuthRoute } from './auth/googleAuthRoute.js'
import { initDatabase } from '../model/registerTables.js'

const routePaths = [
  {
    routepath: '/',
    router: userRoute,
    middlewares: []
  },
  {
    routepath: '/ai',
    router: aiFeedbackRoute,
    middlewares: []
  },
  {
    routepath: '/auth',
    router: googleAuthRoute,
    middlewares: []
  }
]

async function startServer (app) {
  try {
    const port = process.env.PORT || 3000
    await initDatabase()

    app.use(express.json())

    for (const routes of routePaths) {
      const router = routes.router(routes.middlewares)
      if (router) {
        app.use(routes.routepath, router)
      }
    }

    app.listen(port, () => {
      console.log(`server running on port ${port}`)
    })
  } catch (error) {
    console.log('Server Error', error)
  }
}

export { startServer }
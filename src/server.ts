import 'dotenv/config'

import { readFile } from 'node:fs/promises'

import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import { toNodeHandler } from 'better-auth/node'
import cors from 'cors'
import express from 'express'

import { env } from './config/env.js'
import { type Context, createContext } from './graphql/context.js'
import { resolvers } from './graphql/resolvers/index.js'
import { logger } from './infrastructure/logger.js'
import { auth } from './lib/betterAuth.js'
import { formatGraphQLError } from './lib/errors/formatGraphQLError.js'
import { errorHandler } from './lib/middleware/errorHandler.js'
import { notFoundHandler } from './lib/middleware/notFoundHandler.js'
import { connectRedis } from './lib/redis.js'

const app = express()

const PORT = env.PORT

const DEFAULT_ALLOWED_ORIGINS = ['http://localhost:3000', 'https://tech-graph-eight.vercel.app']

const allowedOrigins = [
    ...DEFAULT_ALLOWED_ORIGINS,
    ...(env.CLIENT_URL?.split(',') ?? [])
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter(Boolean),
]

const typeDefs = await readFile(new URL('./graphql/schema.graphql', import.meta.url), 'utf8')

const graphqlServer = new ApolloServer<Context>({
    typeDefs,
    resolvers,
    includeStacktraceInErrorResponses: false,
    formatError: formatGraphQLError,
})

await graphqlServer.start()

app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    }),
)

app.all('/api/auth/{*any}', toNodeHandler(auth))

app.use(express.json())

app.use(
    '/graphql',
    expressMiddleware(graphqlServer, {
        context: async ({ req, res }) => {
            return createContext(req, res)
        },
    }),
)
connectRedis().catch((err) => {
    logger.error('OTP features are unavailable', err)
})

app.get('/', (req, res) => {
    res.json({
        message: 'Tech Graph API is running',
    })
})

app.get('/health', (_req, res) => {
    res.status(200).json({
        status: 'ok',
        timestamp: new Date().toISOString(),
    })
})

app.use(notFoundHandler)
app.use(errorHandler)

app.listen(PORT, () => {
    logger.info(`Server started at Port ${PORT}`)
    logger.info(`Graphql Server started`)
})

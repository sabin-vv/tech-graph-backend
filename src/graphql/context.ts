import { logger } from 'better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import type { Request } from 'express'

import { verifyAuthToken } from '../lib/auth.js'
import { auth } from '../lib/betterAuth.js'
import { AppError } from '../lib/errors/AppError.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../lib/errors/GraphQLError.js'

export interface Context {
    userId: string | null
}
export const createContext = async (req: Request): Promise<Context> => {
    const authorization = req.headers.authorization

    if (typeof authorization === 'string' && authorization.startsWith('Bearer ')) {
        const token = authorization.slice(7).trim()

        try {
            const userId = verifyAuthToken(token)
            logger.info('USER', userId)
            return { userId }
        } catch (error) {
            if (error instanceof AppError && error.statusCode >= 500) {
                throw error
            }

            logger.error('Authentication failed', {
                reason: error instanceof Error ? error.message : 'Unknown error',
            })
        }

        return {
            userId: null,
        }
    }

    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        })

        if (session?.user) {
            return { userId: session.user.id }
        }
    } catch (error) {
        logger.error(error instanceof Error ? error.message : 'Session verification failed')
    }
    return { userId: null }
}

export const requireAuth = (context: Context): string => {
    if (!context.userId) {
        throw createGraphQLError('Authentication required', GQL_ERROR_CODES.UNAUTHENTICATED)
    }

    return context.userId
}

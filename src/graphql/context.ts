import { logger } from 'better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import type { Request, Response } from 'express'

import { verifyAuthToken } from '../lib/auth.js'
import { clearAuthCookie, getAuthCookie, setAuthCookie } from '../lib/authCookie.js'
import { auth } from '../lib/betterAuth.js'
import { AppError } from '../lib/errors/AppError.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../lib/errors/GraphQLError.js'

export interface Context {
    userId: string | null
    setAuthCookie: (token: string) => void
    clearAuthCookie: () => void
}
export const createContext = async (req: Request, res: Response): Promise<Context> => {
    const authorization = req.headers.authorization
    const token =
        typeof authorization === 'string' && authorization.startsWith('Bearer ')
            ? authorization.slice(7).trim()
            : getAuthCookie(req)

    if (token) {
        try {
            const userId = verifyAuthToken(token)
            return {
                userId,
                setAuthCookie: (nextToken) => setAuthCookie(res, nextToken),
                clearAuthCookie: () => clearAuthCookie(res),
            }
        } catch (error) {
            if (error instanceof AppError && error.statusCode >= 500) {
                throw error
            }

            logger.error('Authentication failed', {
                reason: error instanceof Error ? error.message : 'Unknown error',
            })
        }

    }

    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        })

        if (session?.user) {
            return {
                userId: session.user.id,
                setAuthCookie: (nextToken) => setAuthCookie(res, nextToken),
                clearAuthCookie: () => clearAuthCookie(res),
            }
        }
    } catch (error) {
        logger.error(error instanceof Error ? error.message : 'Session verification failed')
    }
    return {
        userId: null,
        setAuthCookie: (nextToken) => setAuthCookie(res, nextToken),
        clearAuthCookie: () => clearAuthCookie(res),
    }
}

export const requireAuth = (context: Context): string => {
    if (!context.userId) {
        throw createGraphQLError('Authentication required', GQL_ERROR_CODES.UNAUTHENTICATED)
    }

    return context.userId
}

import { logger } from 'better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import type { Request, Response } from 'express'

import { verifyAuthToken } from '../lib/auth.js'
import { clearAuthCookies, getAccessCookie, getRefreshCookie, setAuthCookies } from '../lib/authCookie.js'
import { revokeAuthSession,rotateAuthSession } from '../lib/authSession.js'
import { auth } from '../lib/betterAuth.js'
import { AppError } from '../lib/errors/AppError.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../lib/errors/GraphQLError.js'

export interface Context {
    userId: string | null
    setAuthCookies: (accessToken: string, refreshToken: string) => void
    clearAuthSession: () => Promise<void>
}

const createSessionContext = (userId: string | null, req: Request, res: Response): Context => ({
    userId,
    setAuthCookies: (accessToken, refreshToken) => setAuthCookies(res, accessToken, refreshToken),
    clearAuthSession: async () => {
        try {
            await revokeAuthSession(getRefreshCookie(req))
        } finally {
            clearAuthCookies(res)
        }
    },
})

export const createContext = async (req: Request, res: Response): Promise<Context> => {
    const authorization = req.headers.authorization
    const token =
        typeof authorization === 'string' && authorization.startsWith('Bearer ')
            ? authorization.slice(7).trim()
            : getAccessCookie(req)

    if (token) {
        try {
            const userId = verifyAuthToken(token)
            return createSessionContext(userId, req, res)
        } catch (error) {
            if (error instanceof AppError && error.statusCode >= 500) {
                throw error
            }

            logger.error('Authentication failed', {
                reason: error instanceof Error ? error.message : 'Unknown error',
            })
        }

    }

    const refreshToken = getRefreshCookie(req)
    if (refreshToken) {
        try {
            const session = await rotateAuthSession(refreshToken)
            const context = createSessionContext(session.userId, req, res)
            context.setAuthCookies(session.accessToken, session.refreshToken)
            return context
        } catch (error) {
            if (error instanceof AppError && error.statusCode >= 500) throw error

            logger.error('Refresh authentication failed', {
                reason: error instanceof Error ? error.message : 'Unknown error',
            })
        }
    }

    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        })

        if (session?.user) {
            return createSessionContext(session.user.id, req, res)
        }
    } catch (error) {
        logger.error(error instanceof Error ? error.message : 'Session verification failed')
    }
    return createSessionContext(null, req, res)
}

export const requireAuth = (context: Context): string => {
    if (!context.userId) {
        throw createGraphQLError('Authentication required', GQL_ERROR_CODES.UNAUTHENTICATED)
    }

    return context.userId
}

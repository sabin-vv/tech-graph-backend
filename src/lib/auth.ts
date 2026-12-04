import { env } from '@config/env'
import jwt, { type JwtPayload } from 'jsonwebtoken'

import { AppError } from './errors/AppError.js'

const getJwtSecret = (): string => {
    const secret = env.JWT_SECRET

    if (!secret) {
        throw new AppError('Authentication service is not configured', {
            statusCode: 500,
            code: 'INTERNAL_SERVER_ERROR',
        })
    }

    return secret
}

const getAccessTokenExpiresInSeconds = (): number => {
    const expiresIn = env.JWT_ACCESS_EXPIRES_IN?.trim()
    const match = expiresIn?.match(/^(\d+)\s*(s|m|h|d)$/i)
    if (!match) return 15 * 60

    const amount = Number(match[1])
    const multiplier = { s: 1, m: 60, h: 60 * 60, d: 24 * 60 * 60 }[match[2]!.toLowerCase() as 's' | 'm' | 'h' | 'd']
    return amount * multiplier
}

export const createAuthToken = (userId: string) => {
    return jwt.sign({ userId }, getJwtSecret(), {
        expiresIn: getAccessTokenExpiresInSeconds(),
    })
}

export const verifyAuthToken = (token: string): string => {
    const secret = getJwtSecret()

    let payload: JwtPayload & { userId?: string }
    try {
        payload = jwt.verify(token, secret) as JwtPayload & {
            userId?: string
        }
    } catch {
        throw new AppError('Invalid auth token', {
            statusCode: 401,
            code: 'UNAUTHENTICATED',
        })
    }

    if (!payload.userId) {
        throw new AppError('Invalid auth token', {
            statusCode: 401,
            code: 'UNAUTHENTICATED',
        })
    }

    return payload.userId
}

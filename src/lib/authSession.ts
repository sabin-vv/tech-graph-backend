import { createHash, randomBytes, randomUUID } from 'node:crypto'

import { env } from '@config/env'

import { createAuthToken } from './auth.js'
import { AppError } from './errors/AppError.js'
import { prisma } from './prisma.js'

const getRefreshTokenTtlMs = (): number => {
    const days = Number.parseInt(env.JWT_REFRESH_EXPIRES_IN_DAYS ?? '30', 10)
    return (Number.isFinite(days) && days > 0 ? days : 30) * 24 * 60 * 60 * 1000
}

export interface AuthSessionTokens {
    accessToken: string
    refreshToken: string
}

const hashRefreshToken = (token: string): string => createHash('sha256').update(token).digest('hex')

const createRefreshToken = (): string => randomBytes(48).toString('base64url')

export const createAuthSession = async (userId: string, accessToken: string): Promise<AuthSessionTokens> => {
    const refreshToken = createRefreshToken()
    const tokenHash = hashRefreshToken(refreshToken)

    await prisma.refreshToken.create({
        data: {
            tokenHash,
            familyId: randomUUID(),
            userId,
            expiresAt: new Date(Date.now() + getRefreshTokenTtlMs()),
        },
    })

    return { accessToken, refreshToken }
}

export const rotateAuthSession = async (refreshToken: string): Promise<AuthSessionTokens & { userId: string }> => {
    const tokenHash = hashRefreshToken(refreshToken)
    const nextRefreshToken = createRefreshToken()
    const nextTokenHash = hashRefreshToken(nextRefreshToken)
    const now = new Date()

    const result = await prisma.$transaction(async (transaction) => {
        const storedToken = await transaction.refreshToken.findUnique({ where: { tokenHash } })

        if (!storedToken || storedToken.expiresAt <= now) {
            throw new AppError('Invalid refresh token', { statusCode: 401, code: 'UNAUTHENTICATED' })
        }

        if (storedToken.revokedAt) {
            await transaction.refreshToken.updateMany({
                where: { familyId: storedToken.familyId, revokedAt: null },
                data: { revokedAt: now },
            })
            throw new AppError('Refresh token reuse detected', { statusCode: 401, code: 'UNAUTHENTICATED' })
        }

        const revoked = await transaction.refreshToken.updateMany({
            where: { id: storedToken.id, revokedAt: null },
            data: { revokedAt: now, replacedByTokenHash: nextTokenHash },
        })

        if (revoked.count !== 1) {
            await transaction.refreshToken.updateMany({
                where: { familyId: storedToken.familyId, revokedAt: null },
                data: { revokedAt: now },
            })
            throw new AppError('Refresh token reuse detected', { statusCode: 401, code: 'UNAUTHENTICATED' })
        }

        await transaction.refreshToken.create({
            data: {
                tokenHash: nextTokenHash,
                familyId: storedToken.familyId,
                userId: storedToken.userId,
                expiresAt: storedToken.expiresAt,
            },
        })

        return storedToken.userId
    })

    return { accessToken: createAuthToken(result), refreshToken: nextRefreshToken, userId: result }
}

export const revokeAuthSession = async (refreshToken: string | null): Promise<void> => {
    if (!refreshToken) return

    await prisma.refreshToken.updateMany({
        where: { tokenHash: hashRefreshToken(refreshToken), revokedAt: null },
        data: { revokedAt: new Date() },
    })
}

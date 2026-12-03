import bcrypt from 'bcryptjs'

import type { MutationResolvers, QueryResolvers } from '../../generated/graphql.js'
import { createAuthToken } from '../../lib/auth.js'
import { createAuthSession } from '../../lib/authSession.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../../lib/errors/GraphQLError.js'
import { withPrismaErrorHandling } from '../../lib/errors/PrismaError.js'
import { consumeSignupVerification, createSignupOtp, verifySignupOtp } from '../../lib/otp.js'
import { prisma } from '../../lib/prisma.js'
import { type Context, requireAuth } from '../context.js'

export const authQueries: QueryResolvers<Context> = {}

export const authMutations: MutationResolvers<Context> = {
    createSignupOtp: async (_, { email }) => {
        const normalizedEmail = email.trim().toLowerCase()
        const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } })

        if (existingUser) {
            throw createGraphQLError('This Email is already registered', GQL_ERROR_CODES.CONFLICT)
        }

        return createSignupOtp(normalizedEmail)
    },

    verifySignupOtp: async (_, { email, challengeId, otp }) => verifySignupOtp(email, challengeId, otp),

    signup: async (_, { input, verificationToken }, context) => {
        const name = input.name.trim()
        const email = input.email.trim().toLowerCase()
        const password = input.password

        if (!name) throw createGraphQLError('Name required', GQL_ERROR_CODES.BAD_USER_INPUT)
        if (!email) throw createGraphQLError('Email required', GQL_ERROR_CODES.BAD_USER_INPUT)
        if (!password.trim()) throw createGraphQLError('Password required', GQL_ERROR_CODES.BAD_USER_INPUT)

        if (password.length < 8)
            throw createGraphQLError('Password should have min 8 character', GQL_ERROR_CODES.BAD_USER_INPUT)

        const existingUser = await prisma.user.findUnique({ where: { email } })

        if (existingUser) throw createGraphQLError('This Email is already registered', GQL_ERROR_CODES.CONFLICT)

        await consumeSignupVerification(email, verificationToken)

        const passwordHash = await bcrypt.hash(password, 12)

        const user = await withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const createdUser = await transaction.user.create({
                    data: {
                        name,
                        email,
                        passwordHash,
                    },
                })

                await transaction.activity.create({
                    data: {
                        userId: createdUser.id,
                        action: 'created',
                        entityType: 'profile',
                        summary: 'Created profile',
                    },
                })

                return createdUser
            }),
        )

        const session = await createAuthSession(user.id, createAuthToken(user.id))
        context.setAuthCookies(session.accessToken, session.refreshToken)

        return {
            user,
        }
    },

    login: async (_, { email, password }, context) => {
        const normalizedEmail = email.trim().toLowerCase()
        if (!normalizedEmail) throw createGraphQLError('Email is required', GQL_ERROR_CODES.BAD_USER_INPUT)
        if (!password) throw createGraphQLError('Password is required', GQL_ERROR_CODES.BAD_USER_INPUT)

        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } })
        if (!user || !user.passwordHash)
            throw createGraphQLError('Invalid credentials', GQL_ERROR_CODES.INVALID_CREDENTIALS)

        const validPassword = await bcrypt.compare(password, user.passwordHash)

        if (!validPassword) throw createGraphQLError('Invalid credentials', GQL_ERROR_CODES.INVALID_CREDENTIALS)

        const session = await createAuthSession(user.id, createAuthToken(user.id))
        context.setAuthCookies(session.accessToken, session.refreshToken)

        return {
            user,
        }
    },

    logout: async (_, __, context) => {
        await context.clearAuthSession()
        return true
    },

    changePassword: async (_, { currentPassword, newPassword }, context) => {
        const userId = requireAuth(context)
        const user = await prisma.user.findUnique({ where: { id: userId } })

        if (!user || !user.passwordHash)
            throw createGraphQLError(
                'Password authentication is unavailable for this account',
                GQL_ERROR_CODES.BAD_USER_INPUT,
            )
        const validPassword = await bcrypt.compare(currentPassword, user.passwordHash)
        if (!validPassword) throw createGraphQLError('Current password is incorrect', GQL_ERROR_CODES.BAD_USER_INPUT)

        if (newPassword.length < 8) {
            throw createGraphQLError('Password must contain at least 8 characters', GQL_ERROR_CODES.BAD_USER_INPUT)
        }
        if (!/[a-z]/.test(newPassword)) {
            throw createGraphQLError('Password must contain a lowercase character', GQL_ERROR_CODES.BAD_USER_INPUT)
        }
        if (!/[A-Z]/.test(newPassword)) {
            throw createGraphQLError('Password must contain an uppercase character', GQL_ERROR_CODES.BAD_USER_INPUT)
        }
        if (!/[0-9]/.test(newPassword)) {
            throw createGraphQLError('Password must contain a number', GQL_ERROR_CODES.BAD_USER_INPUT)
        }

        const passwordHash = await bcrypt.hash(newPassword, 12)
        await withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                await transaction.user.update({
                    where: { id: userId },
                    data: { passwordHash },
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'updated',
                        entityType: 'profile',
                        summary: 'Changed password',
                    },
                })
            }),
        )

        return true
    },
}

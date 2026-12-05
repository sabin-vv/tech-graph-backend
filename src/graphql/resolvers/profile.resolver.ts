import type { MutationResolvers, QueryResolvers, UserResolvers } from '../../generated/graphql.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../../lib/errors/GraphQLError.js'
import { withPrismaErrorHandling } from '../../lib/errors/PrismaError.js'
import { prisma } from '../../lib/prisma.js'
import { assertObjectExists,createAvatarReadUrl, createAvatarUploadUrl } from '../../lib/s3.js'
import { type Context,requireAuth } from '../context.js'

const MAX_AVATAR_SIZE = 5 * 1024 * 1024
const AVATAR_CONTENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export const profileUserResolvers: UserResolvers<Context> = {
    hasPassword: (user) =>
        Boolean((user as { passwordHash?: string | null }).passwordHash),
    avatarUrl: async (user) => {
        if (!user.avatarUrl) return null
        if (user.avatarUrl.startsWith('http')) return user.avatarUrl
        return createAvatarReadUrl(user.avatarUrl)
    },
}

export const profileQueries: QueryResolvers<Context> = {
    me: async (_, __, context) => {
        if (!context.userId) throw createGraphQLError('Authentication required', GQL_ERROR_CODES.UNAUTHENTICATED)

        return prisma.user.findUnique({
            where: {
                id: context.userId,
            },
        })
    },
}

export const profileMutations: MutationResolvers<Context> = {
    updateProfile: async (_, { input }, context) => {
        const userId = requireAuth(context)

        const data = Object.fromEntries(Object.entries(input).filter(([, v]) => v != null))

        if ('name' in data) {
            const name = String(data.name).trim()

            if (!name) {
                throw createGraphQLError('Name cannot be empty', GQL_ERROR_CODES.BAD_USER_INPUT)
            }
            data.name = name
        }

        if ('email' in data) {
            const email = String(data.email).trim().toLowerCase()

            if (!email) {
                throw createGraphQLError('Email cannot be empty', GQL_ERROR_CODES.BAD_USER_INPUT)
            }

            const existingUser = await prisma.user.findUnique({ where: { email } })

            if (existingUser && existingUser.id !== userId) {
                throw createGraphQLError('This Email is already registered', GQL_ERROR_CODES.CONFLICT)
            }

            data.email = email
        }

        return withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const user = await transaction.user.update({
                    where: {
                        id: userId,
                    },
                    data,
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'updated',
                        entityType: 'profile',
                        summary: 'Updated profile',
                    },
                })

                return user
            }),
        )
    },

    createAvatarUploadUrl: async (_, { input }, context) => {
        const userId = requireAuth(context)

        if (!AVATAR_CONTENT_TYPES.has(input.contentType)) {
            throw createGraphQLError('Unsupported avatar image type', GQL_ERROR_CODES.BAD_USER_INPUT)
        }

        if (input.size <= 0 || input.size > MAX_AVATAR_SIZE) {
            throw createGraphQLError('Avatar image must be 5 MB or smaller', GQL_ERROR_CODES.BAD_USER_INPUT)
        }

        const extension =
            input.contentType === 'image/jpeg' ? 'jpg' : input.contentType === 'image/png' ? 'png' : 'webp'
        const objectKey = `avatars/${userId}/${crypto.randomUUID()}.${extension}`
        const uploadUrl = await createAvatarUploadUrl(objectKey, input.contentType)

        return {
            uploadUrl,
            objectKey,
            contentType: input.contentType,
            expiresIn: 300,
        }
    },

    confirmAvatarUpload: async (_, { objectKey }, context) => {
        const userId = requireAuth(context)
        const expectedPrefix = `avatars/${userId}/`

        if (!objectKey.startsWith(expectedPrefix) || objectKey.includes('..')) {
            throw createGraphQLError('Invalid avatar upload', GQL_ERROR_CODES.BAD_USER_INPUT)
        }

        await assertObjectExists(objectKey)

        return withPrismaErrorHandling(() =>
            prisma.user.update({
                where: { id: userId },
                data: { avatarUrl: objectKey },
            }),
        )
    },
}

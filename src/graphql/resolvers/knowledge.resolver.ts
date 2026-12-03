import type { MutationResolvers, QueryResolvers } from '../../generated/graphql.js'
import { recordActivity } from '../../lib/activity.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../../lib/errors/GraphQLError.js'
import { withPrismaErrorHandling } from '../../lib/errors/PrismaError.js'
import { prisma } from '../../lib/prisma.js'
import { type Context,requireAuth } from '../context.js'

export const knowledgeQueries: QueryResolvers<Context> = {
    knowledge: async (_, __, context) => {
        const userId = requireAuth(context)

        return await prisma.knowledge.findMany({
            where: {
                userId,
            },
            include: {
                user: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        })
    },

    knowledgeById: async (_, args, context) => {
        const userId = requireAuth(context)

        return await prisma.knowledge.findFirst({
            where: {
                id: args.id,
                userId,
            },
            include: {
                user: true,
            },
        })
    },
}

export const knowledgeMutations: MutationResolvers<Context> = {
    createKnowledge: async (_, { input }, context) => {
        const userId = requireAuth(context)

        return withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const knowledge = await transaction.knowledge.create({
                    data: {
                        ...input,
                        userId,
                    },
                    include: {
                        user: true,
                    },
                })

                await recordActivity(transaction, {
                    userId,
                    action: 'created',
                    entityType: 'knowledge',
                    summary: knowledge.title,
                })

                return knowledge
            }),
        )
    },

    updateKnowledge: async (_, { id, input }, context) => {
        const userId = requireAuth(context)

        const existingKnowledge = await prisma.knowledge.findFirst({
            where: {
                id,
                userId,
            },
        })

        if (!existingKnowledge) {
            throw createGraphQLError('Knowledge not found', GQL_ERROR_CODES.NOT_FOUND)
        }

        const data = Object.fromEntries(Object.entries(input).filter(([, v]) => v != null))

        return withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const knowledge = await transaction.knowledge.update({
                    where: { id },
                    data,
                    include: { user: true },
                })

                await recordActivity(transaction, {
                    userId,
                    action: 'updated',
                    entityType: 'knowledge',
                    summary: knowledge.title,
                })

                return knowledge
            }),
        )
    },

    deleteKnowledge: async (_, { id }, context) => {
        const userId = requireAuth(context)

        return await withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const existingKnowledge = await transaction.knowledge.findFirst({
                    where: {
                        id,
                        userId,
                    },
                    select: {
                        id: true,
                        title: true,
                    },
                })

                if (!existingKnowledge) {
                    throw createGraphQLError('Knowledge not found', GQL_ERROR_CODES.NOT_FOUND)
                }

                await transaction.connection.deleteMany({
                    where: {
                        userId,
                        OR: [{ sourceId: id }, { targetId: id }],
                    },
                })

                await transaction.resource.deleteMany({
                    where: {
                        knowledgeId: id,
                        userId,
                    },
                })

                await transaction.knowledge.delete({
                    where: {
                        id,
                    },
                })

                await recordActivity(transaction, {
                    userId,
                    action: 'deleted',
                    entityType: 'knowledge',
                    summary: existingKnowledge.title,
                })

                return true
            }),
        )
    },
}

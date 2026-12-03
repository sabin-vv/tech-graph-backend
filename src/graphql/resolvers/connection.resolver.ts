import type { MutationResolvers, QueryResolvers } from '../../generated/graphql.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../../lib/errors/GraphQLError.js'
import { withPrismaErrorHandling } from '../../lib/errors/PrismaError.js'
import { prisma } from '../../lib/prisma.js'
import { type Context,requireAuth } from '../context.js'
import { includeKnowledgeRelation } from './shared.js'

export const connectionQueries: QueryResolvers<Context> = {
    connections: async (_, __, context) => {
        const userId = requireAuth(context)

        return await prisma.connection.findMany({
            where: {
                userId,
            },
            include: includeKnowledgeRelation,
            orderBy: {
                createdAt: 'desc',
            },
        })
    },

    connectionsByKnowledge: async (_, args, context) => {
        const userId = requireAuth(context)

        return await prisma.connection.findMany({
            where: {
                userId,
                OR: [{ sourceId: args.id }, { targetId: args.id }],
            },
            include: includeKnowledgeRelation,
        })
    },
}

export const connectionMutations: MutationResolvers<Context> = {
    createConnection: async (_, { input }, context) => {
        const userId = requireAuth(context)

        const knowledge = await prisma.knowledge.findMany({
            where: {
                userId,
                id: {
                    in: [input.sourceId, input.targetId],
                },
            },
            select: {
                id: true,
                title: true,
            },
        })
        if (knowledge.length !== 2) {
            throw createGraphQLError('Knowledge not found', GQL_ERROR_CODES.NOT_FOUND)
        }

        const source = knowledge.find((item) => item.id === input.sourceId)
        const target = knowledge.find((item) => item.id === input.targetId)
        if (!source || !target) {
            throw createGraphQLError('Knowledge not found', GQL_ERROR_CODES.NOT_FOUND)
        }

        return withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const connection = await transaction.connection.create({
                    data: {
                        ...input,
                        userId,
                    },
                    include: includeKnowledgeRelation,
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'created',
                        entityType: 'connection',
                        summary: `${source.title} → ${input.relation} → ${target.title}`,
                    },
                })

                return connection
            }),
        )
    },

    updateConnection: async (_, { id, input }, context) => {
        const userId = requireAuth(context)

        return withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const connection = await transaction.connection.update({
                    where: {
                        id,
                        userId,
                    },
                    data: {
                        ...(input?.relation != null && { relation: input.relation }),
                    },
                    include: includeKnowledgeRelation,
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'updated',
                        entityType: 'connection',
                        summary: `${connection.source.title} → ${connection.relation} → ${connection.target.title}`,
                    },
                })

                return connection
            }),
        )
    },

    deleteConnection: async (_, { id }, context) => {
        const userId = requireAuth(context)

        await withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const connection = await transaction.connection.delete({
                    where: {
                        id,
                        userId,
                    },
                    include: includeKnowledgeRelation,
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'deleted',
                        entityType: 'connection',
                        summary: `${connection.source.title} → ${connection.relation} → ${connection.target.title}`,
                    },
                })
            }),
        )

        return true
    },
}

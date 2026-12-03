import type { MutationResolvers, QueryResolvers } from '../../generated/graphql.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../../lib/errors/GraphQLError.js'
import { withPrismaErrorHandling } from '../../lib/errors/PrismaError.js'
import { prisma } from '../../lib/prisma.js'
import { type Context,requireAuth } from '../context.js'

export const resourceQueries: QueryResolvers<Context> = {
    resources: async (_, __, context) => {
        const userId = requireAuth(context)

        return await prisma.resource.findMany({
            where: { userId },
            include: {
                user: true,
                knowledge: {
                    include: {
                        user: true,
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        })
    },

    resourcesByKnowledge: async (_, args, context) => {
        const userId = requireAuth(context)

        return await prisma.resource.findMany({
            where: {
                knowledgeId: args.id,
                userId,
            },
            include: {
                user: true,
                knowledge: {
                    include: {
                        user: true,
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        })
    },
}

export const resourceMutations: MutationResolvers<Context> = {
    createResource: async (_, { input }, context) => {
        const userId = requireAuth(context)

        const knowledge = await prisma.knowledge.findFirst({
            where: {
                userId,
                id: input.knowledgeId,
            },
        })

        if (!knowledge) {
            throw createGraphQLError('Knowledge not found', GQL_ERROR_CODES.NOT_FOUND)
        }

        return withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const resource = await transaction.resource.create({
                    data: { ...input, userId },
                    include: {
                        user: true,
                        knowledge: {
                            include: {
                                user: true,
                            },
                        },
                    },
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'created',
                        entityType: 'resource',
                        summary: resource.title,
                    },
                })

                return resource
            }),
        )
    },

    updateResource: async (_, { id, input }, context) => {
        const userId = requireAuth(context)

        const data = Object.fromEntries(Object.entries(input).filter(([, v]) => v != null))

        return withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const resource = await transaction.resource.update({
                    where: { id, userId },
                    data,
                    include: {
                        user: true,
                        knowledge: {
                            include: {
                                user: true,
                            },
                        },
                    },
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'updated',
                        entityType: 'resource',
                        summary: resource.title,
                    },
                })

                return resource
            }),
        )
    },

    deleteResource: async (_, { id }, context) => {
        const userId = requireAuth(context)

        await withPrismaErrorHandling(() =>
            prisma.$transaction(async (transaction) => {
                const resource = await transaction.resource.delete({
                    where: { id, userId },
                })

                await transaction.activity.create({
                    data: {
                        userId,
                        action: 'deleted',
                        entityType: 'resource',
                        summary: resource.title,
                    },
                })
            }),
        )
        return true
    },
}

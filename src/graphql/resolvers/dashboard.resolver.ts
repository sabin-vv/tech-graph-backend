import type { QueryResolvers } from '../../generated/graphql.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../../lib/errors/GraphQLError.js'
import { prisma } from '../../lib/prisma.js'
import { type Context,requireAuth } from '../context.js'

export const dashboardQueries: QueryResolvers<Context> = {
    recentActivity: async (_, args, context) => {
        const userId = requireAuth(context)
        const limit = Math.max(1, Math.min(args.limit ?? 20, 50))
        let cursorFilter = {}

        if (args.cursor) {
            try {
                const decoded = Buffer.from(args.cursor, 'base64url').toString('utf8')
                const parsed: unknown = JSON.parse(decoded)
                if (
                    typeof parsed !== 'object' ||
                    parsed === null ||
                    !('id' in parsed) ||
                    typeof parsed.id !== 'string' ||
                    !('createdAt' in parsed) ||
                    typeof parsed.createdAt !== 'string'
                ) {
                    throw createGraphQLError('Invalid activity cursor', GQL_ERROR_CODES.BAD_USER_INPUT)
                }

                const createdAt = new Date(parsed.createdAt)
                if (Number.isNaN(createdAt.getTime())) {
                    throw createGraphQLError('Invalid activity cursor', GQL_ERROR_CODES.BAD_USER_INPUT)
                }

                cursorFilter = {
                    OR: [{ createdAt: { lt: createdAt } }, { createdAt, id: { lt: parsed.id } }],
                }
            } catch {
                throw createGraphQLError('Invalid activity cursor', GQL_ERROR_CODES.BAD_USER_INPUT)
            }
        }

        const records = await prisma.activity.findMany({
            where: {
                userId,
                ...cursorFilter,
            },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: limit + 1,
        })

        const hasMore = records.length > limit
        const items = hasMore ? records.slice(0, limit) : records
        const lastItem = items.at(-1)
        const nextCursor =
            hasMore && lastItem
                ? Buffer.from(
                      JSON.stringify({
                          createdAt: lastItem.createdAt.toISOString(),
                          id: lastItem.id,
                      }),
                  ).toString('base64url')
                : null

        return { items, nextCursor, hasMore }
    },

    dashboardSummary: async (_, __, context) => {
        const userId = requireAuth(context)

        const [knowledgeCount, connectionCount, resourceCount, tagCounts] = await Promise.all([
            prisma.knowledge.count({ where: { userId } }),
            prisma.connection.count({ where: { userId } }),
            prisma.resource.count({ where: { userId } }),
            prisma.$queryRaw<Array<{ count: number }>>`
                    SELECT COUNT(DISTINCT LOWER(BTRIM(tag)))::int AS count
                    FROM "Knowledge"
                    CROSS JOIN LATERAL UNNEST("tags") AS tags(tag)
                    WHERE "userId" = ${userId}
                      AND BTRIM(tag) <> ''
                `,
        ])

        return {
            knowledgeCount,
            connectionCount,
            resourceCount,
            uniqueTagCount: tagCounts[0]?.count ?? 0,
        }
    },
}


import type { QueryResolvers } from '../../generated/graphql.js'
import type { Relation } from '../../generated/graphql.js'
import { prisma } from '../../lib/prisma.js'
import { type Context,requireAuth } from '../context.js'

export const searchQueries: QueryResolvers<Context> = {
    globalSearch: async (_, args, context) => {
        const userId = requireAuth(context)
        const query = args.query.trim()
        const limit = Math.max(1, Math.min(args.limit ?? 20, 50))
        const offset = args.cursor ? Number.parseInt(Buffer.from(args.cursor, 'base64url').toString('utf8'), 10) : 0
        const searchOffset = Number.isFinite(offset) && offset >= 0 ? offset : 0
        const relationValues = ['uses', 'related_to', 'part_of', 'depends_on', 'built_with', 'extends']
        const relationFilter = relationValues.includes(query.toLowerCase())
            ? { relation: { equals: query.toLowerCase() as Relation } }
            : null

        if (query.length < 2) {
            return { items: [], nextCursor: null, hasMore: false }
        }

        const [knowledge, connections, resources] = await Promise.all([
            prisma.knowledge.findMany({
                where: {
                    userId,
                    OR: [
                        { title: { contains: query, mode: 'insensitive' } },
                        { description: { contains: query, mode: 'insensitive' } },
                        { tags: { has: query } },
                    ],
                },
                orderBy: { updatedAt: 'desc' },
            }),
            prisma.connection.findMany({
                where: {
                    userId,
                    OR: [
                        { source: { title: { contains: query, mode: 'insensitive' } } },
                        { target: { title: { contains: query, mode: 'insensitive' } } },
                        ...(relationFilter ? [relationFilter] : []),
                    ],
                },
                orderBy: { updatedAt: 'desc' },
                include: { source: true, target: true },
            }),
            prisma.resource.findMany({
                where: {
                    userId,
                    OR: [
                        { title: { contains: query, mode: 'insensitive' } },
                        { description: { contains: query, mode: 'insensitive' } },
                        { url: { contains: query, mode: 'insensitive' } },
                    ],
                },
                orderBy: { updatedAt: 'desc' },
                include: { knowledge: true },
            }),
        ])

        const items = [
            ...knowledge.map((item) => ({
                id: item.id,
                category: 'knowledge' as const,
                title: item.title,
                subtitle: `${item.type} · Knowledge`,
                href: `/knowledge/${item.id}`,
                updatedAt: item.updatedAt,
            })),
            ...connections.map((item) => ({
                id: item.id,
                category: 'connection' as const,
                title: `${item.source.title} and ${item.target.title}`,
                subtitle: `Connection · ${item.relation}`,
                href: `/knowledge/${item.sourceId}#connections`,
                updatedAt: item.updatedAt,
            })),
            ...resources.map((item) => ({
                id: item.id,
                category: 'resource' as const,
                title: item.title,
                subtitle: `Resource · ${item.type}`,
                href: `/knowledge/${item.knowledgeId}#resources`,
                updatedAt: item.updatedAt,
            })),
        ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())

        const pageItems = items.slice(searchOffset, searchOffset + limit)
        const nextOffset = searchOffset + pageItems.length

        return {
            items: pageItems.map(({ updatedAt: _updatedAt, ...item }) => item),
            nextCursor: nextOffset < items.length ? Buffer.from(String(nextOffset)).toString('base64url') : null,
            hasMore: nextOffset < items.length,
        }
    },
}


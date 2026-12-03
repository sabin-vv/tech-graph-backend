import type { Context } from '../context.js'

export const includeKnowledgeRelation = {
    source: { include: { user: true } },
    target: { include: { user: true } },
} as const
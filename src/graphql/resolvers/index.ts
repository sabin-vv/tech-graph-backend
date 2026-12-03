import type { Resolvers } from '../../generated/graphql.js'
import type { Context } from '../context.js'
import { authMutations, authQueries } from './auth.resolver.js'
import { connectionMutations, connectionQueries } from './connection.resolver.js'
import { dashboardQueries } from './dashboard.resolver.js'
import { knowledgeMutations, knowledgeQueries } from './knowledge.resolver.js'
import { profileMutations, profileQueries, profileUserResolvers } from './profile.resolver.js'
import { resourceMutations, resourceQueries } from './resource.resolver.js'
import { searchQueries } from './search.resolver.js'
import { settingsMutations, settingsQueries } from './settings.resolver.js'

export const resolvers: Resolvers<Context> = {
    User: profileUserResolvers,
    Query: {
        ...searchQueries,
        ...dashboardQueries,
        ...settingsQueries,
        ...profileQueries,
        ...authQueries,
        ...resourceQueries,
        ...connectionQueries,
        ...knowledgeQueries,
    },
    Mutation: {
        ...settingsMutations,
        ...profileMutations,
        ...authMutations,
        ...resourceMutations,
        ...connectionMutations,
        ...knowledgeMutations,
    },
}

import type { MutationResolvers, QueryResolvers } from '../../generated/graphql.js'
import { createGraphQLError, GQL_ERROR_CODES } from '../../lib/errors/GraphQLError.js'
import { withPrismaErrorHandling } from '../../lib/errors/PrismaError.js'
import { prisma } from '../../lib/prisma.js'
import { type Context,requireAuth } from '../context.js'

const defaultUserSettings = {
    language: 'en',
    timeZone: 'local',
    dateFormat: 'yyyy-MM-dd',
    theme: 'dark',
    accentColor: 'violet',
    inAppNotifications: false,
    emailNotifications: false,
} as const

const userSettingsOptions = {
    language: ['en', 'es', 'ko', 'ja', 'hi', 'fr', 'de'],
    timeZone: [
        'local',
        'Asia/Kolkata',
        'UTC',
        'America/New_York',
        'America/Los_Angeles',
        'Europe/London',
        'Europe/Berlin',
        'Asia/Tokyo',
    ],
    dateFormat: ['yyyy-MM-dd', 'MM/dd/yyyy', 'dd/MM/yyyy', 'dd MMM yyyy'],
    theme: ['light', 'dark'],
    accentColor: ['violet', 'blue', 'teal', 'amber'],
} as const

export const settingsQueries: QueryResolvers<Context> = {
    userSettings: async (_, __, context) => {
        const userId = requireAuth(context)
        const settings = await prisma.userSettings.findUnique({
            where: { userId },
        })

        return settings ?? defaultUserSettings
    },
}

export const settingsMutations: MutationResolvers<Context> = {
    updateUserSettings: async (_, { input }, context) => {
        const userId = requireAuth(context)
        const data = {
            ...(input.language != null && { language: input.language }),
            ...(input.timeZone != null && { timeZone: input.timeZone }),
            ...(input.dateFormat != null && { dateFormat: input.dateFormat }),
            ...(input.theme != null && { theme: input.theme }),
            ...(input.accentColor != null && { accentColor: input.accentColor }),
            ...(input.inAppNotifications != null && {
                inAppNotifications: input.inAppNotifications,
            }),
            ...(input.emailNotifications != null && {
                emailNotifications: input.emailNotifications,
            }),
        }

        for (const field of ['language', 'timeZone', 'dateFormat', 'theme', 'accentColor'] as const) {
            const value = input[field]
            const allowedValues: readonly string[] = userSettingsOptions[field]
            if (value != null && !allowedValues.includes(value)) {
                throw createGraphQLError(`Invalid ${field} setting`, GQL_ERROR_CODES.BAD_USER_INPUT)
            }
        }

        return withPrismaErrorHandling(() =>
            prisma.userSettings.upsert({
                where: { userId },
                create: {
                    userId,
                    ...defaultUserSettings,
                    ...data,
                },
                update: data,
            }),
        )
    },
}


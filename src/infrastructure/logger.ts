import { env } from '@config/env'
import { pino } from 'pino'

const isProduction = env.NODE_ENV === 'production'

export const logger = pino({
    level: env.LOG_LEVEL ?? (isProduction ? 'info' : 'debug'),

    redact: {
        paths: [
            'password',
            'confirmPassword',
            'otp',
            'token',
            'accessToken',
            'refreshToken',
            'authorization',
            'headers.authorization',
            'email',
        ],
        censor: '[READACTED]',
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
        level(label) {
            return { level: label }
        },
    },

    ...(isProduction
        ? {}
        : {
              transport: {
                  target: 'pino-pretty',
                  options: {
                      colorize: true,
                      translateTime: 'SYS:standard',
                      ignore: 'pid,hostname',
                      singleLine: false,
                  },
              },
          }),
})

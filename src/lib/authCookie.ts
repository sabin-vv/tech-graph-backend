import type { Request, Response } from 'express'

export const AUTH_COOKIE_NAME = 'techgraph_auth'
const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
}

export const getAuthCookie = (request: Request): string | null => {
    const cookieHeader = request.headers.cookie
    if (!cookieHeader) return null

    for (const cookie of cookieHeader.split(';')) {
        const separator = cookie.indexOf('=')
        if (separator < 0) continue

        const name = cookie.slice(0, separator).trim()
        if (name !== AUTH_COOKIE_NAME) continue

        return decodeURIComponent(cookie.slice(separator + 1).trim()) || null
    }

    return null
}

export const setAuthCookie = (response: Response, token: string): void => {
    response.cookie(AUTH_COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: AUTH_COOKIE_MAX_AGE,
    })
}

export const clearAuthCookie = (response: Response): void => {
    response.clearCookie(AUTH_COOKIE_NAME, cookieOptions)
}

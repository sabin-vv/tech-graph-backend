import type { Request, Response } from 'express'

export const ACCESS_COOKIE_NAME = 'techgraph_access'
export const REFRESH_COOKIE_NAME = 'techgraph_refresh'
const LEGACY_AUTH_COOKIE_NAME = 'techgraph_auth'

const parseDurationMs = (value: string | undefined, fallback: number): number => {
    const match = value?.trim().match(/^(\d+)\s*(s|m|h|d)$/i)
    if (!match) return fallback

    const amount = Number(match[1])
    const multiplier = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[
        match[2]!.toLowerCase() as 's' | 'm' | 'h' | 'd'
    ]
    return amount * multiplier
}

const parseSameSite = (): 'strict' | 'lax' | 'none' => {
    const value = process.env.AUTH_COOKIE_SAME_SITE?.trim().toLowerCase()
    return value === 'strict' || value === 'none' ? value : 'lax'
}

const accessCookieName = process.env.AUTH_ACCESS_COOKIE_NAME?.trim() || ACCESS_COOKIE_NAME
const refreshCookieName = process.env.AUTH_REFRESH_COOKIE_NAME?.trim() || REFRESH_COOKIE_NAME
const accessCookieMaxAge = parseDurationMs(process.env.JWT_ACCESS_EXPIRES_IN, 15 * 60 * 1000)
const refreshCookieMaxAge = parseDurationMs(
    process.env.JWT_REFRESH_EXPIRES_IN_DAYS ? `${process.env.JWT_REFRESH_EXPIRES_IN_DAYS}d` : undefined,
    30 * 24 * 60 * 60 * 1000,
)
const cookieSecure = process.env.AUTH_COOKIE_SECURE
    ? process.env.AUTH_COOKIE_SECURE.trim().toLowerCase() === 'true'
    : process.env.NODE_ENV === 'production'
const cookieSameSite = parseSameSite()
const cookieDomain = process.env.AUTH_COOKIE_DOMAIN?.trim()

const cookieOptions = {
    httpOnly: true,
    secure: cookieSecure,
    sameSite: cookieSameSite,
    path: '/',
    ...(cookieDomain ? { domain: cookieDomain } : {}),
}

const getCookie = (request: Request, cookieName: string): string | null => {
    const cookieHeader = request.headers.cookie
    if (!cookieHeader) return null

    for (const cookie of cookieHeader.split(';')) {
        const separator = cookie.indexOf('=')
        if (separator < 0) continue

        const name = cookie.slice(0, separator).trim()
        if (name !== cookieName) continue

        try {
            return decodeURIComponent(cookie.slice(separator + 1).trim()) || null
        } catch {
            return null
        }
    }

    return null
}

export const getAccessCookie = (request: Request): string | null =>
    getCookie(request, accessCookieName) ?? getCookie(request, LEGACY_AUTH_COOKIE_NAME)

export const getRefreshCookie = (request: Request): string | null => getCookie(request, refreshCookieName)

export const setAuthCookies = (response: Response, accessToken: string, refreshToken: string): void => {
    response.cookie(accessCookieName, accessToken, {
        ...cookieOptions,
        maxAge: accessCookieMaxAge,
    })
    response.cookie(refreshCookieName, refreshToken, {
        ...cookieOptions,
        maxAge: refreshCookieMaxAge,
    })
}

export const clearAuthCookies = (response: Response): void => {
    response.clearCookie(accessCookieName, cookieOptions)
    response.clearCookie(refreshCookieName, cookieOptions)
    response.clearCookie(LEGACY_AUTH_COOKIE_NAME, cookieOptions)
}

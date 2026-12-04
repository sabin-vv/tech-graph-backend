import assert from 'node:assert/strict'
import { test } from 'node:test'

import jwt from 'jsonwebtoken'

import { createAuthToken, verifyAuthToken } from '../src/lib/auth.js'
import { AppError } from '../src/lib/errors/AppError.js'
import { env } from '../src/config/env.js'

const originalSecret = env.JWT_SECRET

test.beforeEach(() => {
    env.JWT_SECRET = 'test-jwt-secret'
})

test.after(() => {
    if (originalSecret === undefined) {
        delete env.JWT_SECRET
    } else {
        env.JWT_SECRET = originalSecret
    }
})

test('creates and verifies a token for the user', () => {
    const token = createAuthToken('user-123')

    assert.equal(verifyAuthToken(token), 'user-123')
})

test('rejects a token signed with another secret', () => {
    const token = jwt.sign({ userId: 'user-123' }, 'wrong-secret')

    assert.throws(
        () => verifyAuthToken(token),
        (error: unknown) => {
            return error instanceof AppError && error.statusCode === 401 && error.code === 'UNAUTHENTICATED'
        },
    )
})

test('rejects a valid token without a user id', () => {
    const token = jwt.sign({ role: 'anonymous' }, 'test-jwt-secret')

    assert.throws(
        () => verifyAuthToken(token),
        (error: unknown) => {
            return error instanceof AppError && error.code === 'UNAUTHENTICATED'
        },
    )
})

test('fails clearly when the JWT secret is missing', () => {
    delete env.JWT_SECRET

    assert.throws(
        () => createAuthToken('user-123'),
        (error: unknown) => {
            return error instanceof AppError && error.statusCode === 500 && error.code === 'INTERNAL_SERVER_ERROR'
        },
    )
})

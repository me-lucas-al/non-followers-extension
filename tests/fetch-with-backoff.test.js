import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createFetchWithBackoff } from '../src/instagram/http/fetch-with-backoff.js'

const skipWaiting = async () => {}
const buildResponse = (status, retryAfterSeconds) =>
  new Response(null, { status, headers: retryAfterSeconds ? { 'Retry-After': String(retryAfterSeconds) } : {} })

test('retries a rate limited request until it succeeds', async () => {
  let attemptCount = 0
  const sendFlakyRequest = async () => buildResponse(++attemptCount < 3 ? 429 : 200)

  const response = await createFetchWithBackoff(sendFlakyRequest, skipWaiting)('https://example.test', {})

  assert.equal(response.status, 200)
  assert.equal(attemptCount, 3)
})

test('gives up at once when Retry-After is too long', async () => {
  let attemptCount = 0
  const sendLimitedRequest = async () => {
    attemptCount += 1
    return buildResponse(429, 3600)
  }

  const response = await createFetchWithBackoff(sendLimitedRequest, skipWaiting)('https://example.test', {})

  assert.equal(response.status, 429)
  assert.equal(attemptCount, 1)
})

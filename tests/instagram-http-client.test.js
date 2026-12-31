import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInstagramHttpClient } from '../src/instagram/http/instagram-http-client.js'
import {
  ActionBlockedError,
  NetworkUnavailableError,
  RateLimitedError,
  SessionExpiredError,
  UnexpectedInstagramResponseError,
} from '../src/domain/errors.js'

const fakeSession = {
  getCsrfToken: () => 'csrf',
  getWwwClaim: () => 'hmac.claim',
  getFbDtsg: () => 'dtsg-token',
  getAjaxRolloutHash: () => '1030512345',
  getJazoest: () => '21048',
}

const createClientAnswering = (sendFetchRequest) =>
  createInstagramHttpClient({
    instagramSession: fakeSession,
    siteOrigin: 'https://www.instagram.com',
    sendFetchRequest,
    sendFetchRequestWithBackoff: sendFetchRequest,
  })

const answerWith = (body, status) => async () => new Response(body, { status })

const expectations = [
  ['429 becomes RateLimitedError', answerWith('{}', 429), RateLimitedError],
  ['403 becomes SessionExpiredError', answerWith('{}', 403), SessionExpiredError],
  ['400 feedback_required becomes ActionBlockedError', answerWith('{"message":"feedback_required"}', 400), ActionBlockedError],
  ['400 spam flag becomes ActionBlockedError', answerWith('{"spam":true}', 400), ActionBlockedError],
  ['400 checkpoint error_type becomes ActionBlockedError', answerWith('{"error_type":"checkpoint_required"}', 400), ActionBlockedError],
  ['HTML body becomes UnexpectedInstagramResponseError', answerWith('<!DOCTYPE html>', 200), UnexpectedInstagramResponseError],
  ['offline becomes NetworkUnavailableError', async () => { throw new TypeError('Failed to fetch') }, NetworkUnavailableError],
]

for (const [description, sendFetchRequest, expectedError] of expectations) {
  test(description, async () => {
    await assert.rejects(createClientAnswering(sendFetchRequest).getJson('/api/v1/x/'), expectedError)
  })
}

test('sends csrf token, www claim, ajax headers, dtsg form fields and same-origin credentials', async () => {
  let sentRequest = null
  const recordRequest = async (requestUrl, requestInit) => {
    sentRequest = { requestUrl, requestInit }
    return new Response('{"status":"ok"}', { status: 200 })
  }

  await createClientAnswering(recordRequest).postForm('/api/v1/friendships/destroy/7/', { user_id: '7' })

  assert.equal(sentRequest.requestUrl, 'https://www.instagram.com/api/v1/friendships/destroy/7/')
  assert.equal(sentRequest.requestInit.headers['X-CSRFToken'], 'csrf')
  assert.equal(sentRequest.requestInit.headers['X-IG-WWW-Claim'], 'hmac.claim')
  assert.equal(sentRequest.requestInit.headers['X-ASBD-ID'], '359341')
  assert.equal(sentRequest.requestInit.headers['X-Instagram-AJAX'], '1030512345')
  assert.equal(sentRequest.requestInit.credentials, 'same-origin')
  assert.deepEqual(Object.fromEntries(sentRequest.requestInit.body.entries()), {
    user_id: '7',
    fb_dtsg: 'dtsg-token',
    jazoest: '21048',
  })
})

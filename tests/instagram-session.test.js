import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInstagramSession } from '../src/instagram/http/instagram-session.js'
import { NotLoggedInError } from '../src/domain/errors.js'

const createSessionWithCookies = (cookieHeader) => createInstagramSession(() => cookieHeader, () => null)

test('reads the logged user id and csrf token from cookies', () => {
  const instagramSession = createSessionWithCookies('mid=a; ds_user_id=123; csrftoken=abc%3D')

  assert.equal(instagramSession.requireLoggedUserId(), '123')
  assert.equal(instagramSession.getCsrfToken(), 'abc=')
})

test('throws when nobody is logged in', () => {
  assert.throws(() => createSessionWithCookies('mid=a').requireLoggedUserId(), NotLoggedInError)
})

test('ignores malformed cookie values', () => {
  assert.equal(createSessionWithCookies('csrftoken=%E0%A4%A').getCsrfToken(), null)
})

test('reads page tokens and derives jazoest from fb_dtsg', () => {
  const inlineScripts = [
    '["DTSGInitialData",[],{"token":"AB"}]',
    '{"rollout_hash":"1030512345"}',
  ]
  const instagramSession = createInstagramSession(() => 'csrftoken=XY', () => null, () => inlineScripts)

  assert.equal(instagramSession.getFbDtsg(), 'AB')
  assert.equal(instagramSession.getAjaxRolloutHash(), '1030512345')
  assert.equal(instagramSession.getJazoest(), '2131')
})

test('falls back to csrftoken when deriving jazoest without fb_dtsg', () => {
  const instagramSession = createSessionWithCookies('csrftoken=AB')

  assert.equal(instagramSession.getFbDtsg(), null)
  assert.equal(instagramSession.getJazoest(), '2131')
})

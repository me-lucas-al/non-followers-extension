import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ensureUnfollowSucceeded, parseUsersPage } from '../src/instagram/friendships/instagram-response-parsers.js'
import { UnfollowRejectedError } from '../src/domain/errors.js'

test('keeps only https profile pictures', () => {
  const usersPage = parseUsersPage({
    status: 'ok',
    users: [{ pk: 1, username: 'a', profile_pic_url: 'javascript:alert(1)' }],
  })

  assert.equal(usersPage.users[0].profilePictureUrl, '')
  assert.equal(usersPage.nextPageCursor, null)
})

test('rejects an unfollow answer that is not ok', () => {
  assert.throws(() => ensureUnfollowSucceeded({ status: 'fail' }), UnfollowRejectedError)
  assert.doesNotThrow(() => ensureUnfollowSucceeded({ status: 'ok' }))
})

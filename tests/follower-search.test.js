import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createFollowerSearch } from '../src/instagram/friendships/follower-search.js'
import { createUserPagesReader } from '../src/instagram/friendships/paged-users-loader.js'
import { FollowCheckInconclusiveError } from '../src/domain/errors.js'
import { buildApiUser, createFakePagedHttpClient, skipWaiting } from './fakes/fake-paged-http-client.js'

const targetUser = { id: '7', username: 'ana' }
const searchFollowers = (pagesByCursor) =>
  createFollowerSearch(createUserPagesReader(createFakePagedHttpClient(pagesByCursor), skipWaiting))('99', targetUser)

test('finds a follower on a later search page', async () => {
  const followsBack = await searchFollowers({
    first: { status: 'ok', users: [buildApiUser(1)], next_max_id: 'second' },
    second: { status: 'ok', users: [buildApiUser(7)] },
  })

  assert.equal(followsBack, true)
})

test('answers no only after the search ends without the target', async () => {
  const followsBack = await searchFollowers({ first: { status: 'ok', users: [] } })

  assert.equal(followsBack, false)
})

test('refuses to answer when the search has too many pages', async () => {
  const endlessPages = Object.fromEntries(
    ['first', 'p1', 'p2', 'p3', 'p4', 'p5'].map((cursor, pageIndex) => [
      cursor,
      { status: 'ok', users: [buildApiUser(100 + pageIndex)], next_max_id: `p${pageIndex + 1}` },
    ]),
  )

  await assert.rejects(searchFollowers(endlessPages), FollowCheckInconclusiveError)
})

test('sends the username as search query', async () => {
  const fakeHttpClient = createFakePagedHttpClient({ first: { status: 'ok', users: [] } })
  await createFollowerSearch(createUserPagesReader(fakeHttpClient, skipWaiting))('99', targetUser)

  assert.match(fakeHttpClient.requestedPaths[0], /^\/api\/v1\/friendships\/99\/followers\/\?.*query=ana/)
})

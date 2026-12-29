import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPagedUsersLoader, createUserPagesReader } from '../src/instagram/friendships/paged-users-loader.js'
import { UnexpectedInstagramResponseError } from '../src/domain/errors.js'
import { buildApiUser, createFakePagedHttpClient, skipWaiting } from './fakes/fake-paged-http-client.js'

const loadUsers = (fakeHttpClient) =>
  createPagedUsersLoader(createUserPagesReader(fakeHttpClient, skipWaiting))('/list/', () => {})

test('loads every page, removes duplicates and drops incomplete users', async () => {
  const fakeHttpClient = createFakePagedHttpClient({
    first: { status: 'ok', users: [buildApiUser(1), buildApiUser(2)], next_max_id: 'second' },
    second: { status: 'ok', users: [buildApiUser(2), buildApiUser(3), { pk: 9 }, { username: 'x', pk: null }] },
  })

  const loadedUsers = await loadUsers(fakeHttpClient)

  assert.deepEqual(loadedUsers.map((loadedUser) => loadedUser.id), ['1', '2', '3'])
})

test('fails instead of looping when the cursor repeats', async () => {
  const fakeHttpClient = { getJson: async () => ({ status: 'ok', users: [], next_max_id: 'same' }) }

  await assert.rejects(loadUsers(fakeHttpClient), UnexpectedInstagramResponseError)
})

test('fails instead of returning an empty list when the page is malformed', async () => {
  const fakeHttpClient = { getJson: async () => ({ status: 'fail' }) }

  await assert.rejects(loadUsers(fakeHttpClient), UnexpectedInstagramResponseError)
})

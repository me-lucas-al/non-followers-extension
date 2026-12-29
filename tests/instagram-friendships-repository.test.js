import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInstagramFriendshipsRepository } from '../src/instagram/friendships/instagram-friendships-repository.js'

test('unfollow posts user id and profile container module', async () => {
  const postedForms = []
  const fakeHttpClient = {
    postForm: async (apiPath, formFields) => {
      postedForms.push({ apiPath, formFields })
      return { status: 'ok' }
    },
  }

  await createInstagramFriendshipsRepository({ httpClient: fakeHttpClient }).unfollow('7')

  assert.deepEqual(postedForms, [
    { apiPath: '/api/v1/friendships/destroy/7/', formFields: { user_id: '7', container_module: 'profile' } },
  ])
})

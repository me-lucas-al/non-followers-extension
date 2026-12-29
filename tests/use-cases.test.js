import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ListNonFollowersUseCase } from '../src/use-cases/list-non-followers-use-case.js'
import { UnfollowUserUseCase } from '../src/use-cases/unfollow-user-use-case.js'
import { FollowsBackError, NotLoggedInError } from '../src/domain/errors.js'

const loggedSession = { requireLoggedUserId: () => '99' }
const loggedOutSession = {
  requireLoggedUserId: () => {
    throw new NotLoggedInError()
  },
}
const runImmediately = (queuedTask) => queuedTask()

test('lists followed users that are not followers', async () => {
  const fakeRepository = {
    listFollowing: async () => [{ id: '1' }, { id: '2' }, { id: '3' }],
    listFollowers: async () => [{ id: '2' }],
  }

  const nonFollowers = await new ListNonFollowersUseCase(fakeRepository, loggedSession).listNonFollowers(() => {})

  assert.deepEqual(nonFollowers.map((nonFollower) => nonFollower.id), ['1', '3'])
})

test('refuses to analyse without a logged user', async () => {
  await assert.rejects(new ListNonFollowersUseCase({}, loggedOutSession).listNonFollowers(() => {}), NotLoggedInError)
})

test('does not unfollow someone who follows back', async () => {
  const unfollowedIds = []
  const fakeRepository = { checkFollowsBack: async () => true, unfollow: async (userId) => unfollowedIds.push(userId) }
  const unfollowUserUseCase = new UnfollowUserUseCase(fakeRepository, loggedSession, runImmediately)

  await assert.rejects(unfollowUserUseCase.unfollowUser({ id: '7', username: 'friend' }), FollowsBackError)
  assert.deepEqual(unfollowedIds, [])
})

test('unfollows someone who does not follow back', async () => {
  const unfollowedIds = []
  const fakeRepository = { checkFollowsBack: async () => false, unfollow: async (userId) => unfollowedIds.push(userId) }

  await new UnfollowUserUseCase(fakeRepository, loggedSession, runImmediately).unfollowUser({ id: '8', username: 'x' })

  assert.deepEqual(unfollowedIds, ['8'])
})

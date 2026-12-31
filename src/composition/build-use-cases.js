import { ActionBlockedError, RateLimitedError, SessionExpiredError } from '../domain/errors.js'
import { createInstagramSession } from '../instagram/http/instagram-session.js'
import { createFetchWithBackoff } from '../instagram/http/fetch-with-backoff.js'
import { createInstagramHttpClient } from '../instagram/http/instagram-http-client.js'
import { createPagedUsersLoader, createUserPagesReader } from '../instagram/friendships/paged-users-loader.js'
import { createFollowerSearch } from '../instagram/friendships/follower-search.js'
import { createInstagramFriendshipsRepository } from '../instagram/friendships/instagram-friendships-repository.js'
import { ListNonFollowersUseCase } from '../use-cases/list-non-followers-use-case.js'
import { UnfollowUserUseCase } from '../use-cases/unfollow-user-use-case.js'
import { createSerialTaskQueue } from '../shared/serial-task-queue.js'
import { waitMilliseconds } from '../shared/wait-milliseconds.js'

const MINIMUM_INTERVAL_BETWEEN_UNFOLLOWS_MS = 12000
const MINUTE_MS = 60 * 1000
const HALT_DURATION_BY_ERROR = new Map([
  [RateLimitedError, 10 * MINUTE_MS],
  [SessionExpiredError, 10 * MINUTE_MS],
  [ActionBlockedError, 120 * MINUTE_MS],
])

const readUnfollowHaltDurationMs = (unfollowError) =>
  [...HALT_DURATION_BY_ERROR].find(([haltingErrorType]) => unfollowError instanceof haltingErrorType)?.[1] ?? 0

const buildFriendshipsRepository = (instagramSession) => {
  const sendFetchRequest = (requestUrl, requestInit) => fetch(requestUrl, requestInit)
  const httpClient = createInstagramHttpClient({
    instagramSession,
    siteOrigin: window.location.origin,
    sendFetchRequest,
    sendFetchRequestWithBackoff: createFetchWithBackoff(sendFetchRequest, waitMilliseconds),
  })
  const readUserPages = createUserPagesReader(httpClient, waitMilliseconds)

  return createInstagramFriendshipsRepository({
    httpClient,
    loadEveryUserInList: createPagedUsersLoader(readUserPages),
    checkFollowsBack: createFollowerSearch(readUserPages),
  })
}

const readInlineScriptTexts = () =>
  Array.from(document.scripts, (scriptElement) => scriptElement.textContent ?? '')

export const buildUseCases = () => {
  const instagramSession = createInstagramSession(
    () => document.cookie,
    () => window.sessionStorage.getItem('www-claim-v2'),
    readInlineScriptTexts,
  )
  const friendshipsRepository = buildFriendshipsRepository(instagramSession)
  const enqueueUnfollow = createSerialTaskQueue({
    minimumIntervalMs: MINIMUM_INTERVAL_BETWEEN_UNFOLLOWS_MS,
    readHaltDurationMs: readUnfollowHaltDurationMs,
    waitMilliseconds,
    readCurrentTime: () => Date.now(),
  })

  return {
    listNonFollowersUseCase: new ListNonFollowersUseCase(friendshipsRepository, instagramSession),
    unfollowUserUseCase: new UnfollowUserUseCase(friendshipsRepository, instagramSession, enqueueUnfollow),
  }
}

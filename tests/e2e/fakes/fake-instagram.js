import { createFakeAccountDirectory, LOGGED_USER_ID } from './fake-account-directory.js'
import { FAKE_HOME_PAGE, hasValidSessionHeaders, hasValidUnfollowTokens } from './fake-page-auth.js'

const FRIENDSHIP_LIST_PATH = /^\/api\/v1\/friendships\/(\d+)\/(following|followers)\/$/
const UNFOLLOW_PATH = /^\/api\/v1\/friendships\/destroy\/(\d+)\/$/

const replyWith = (route, httpStatus, responseBody, responseHeaders = {}) =>
  route.fulfill({ status: httpStatus, json: responseBody, headers: responseHeaders })

export const createFakeInstagram = () => {
  const accountDirectory = createFakeAccountDirectory()
  const accountState = {
    following: ['alice', 'bob', 'carol', 'dave', 'erin'],
    followers: ['bob', 'carol.fan', 'carol.fan2', 'dave', 'erin'],
    listFailure: null,
    listsDisconnected: false,
    unfollowFailure: null,
  }
  const unfollowRequests = []

  const rejectRequestWithoutSession = async (route) => {
    const requestHeaders = await route.request().allHeaders()
    if (!requestHeaders['x-ig-app-id']) return replyWith(route, 400, { message: 'missing app id' })
    if (!hasValidSessionHeaders(requestHeaders)) return replyWith(route, 401, {})
    return null
  }

  const answerFriendshipList = async (route, [, ownerUserId, listName], searchParams) => {
    if (ownerUserId !== LOGGED_USER_ID) return replyWith(route, 400, { message: 'wrong owner' })
    if (accountState.listsDisconnected) return route.abort('internetdisconnected')
    const { listFailure } = accountState
    if (listFailure) return replyWith(route, listFailure.httpStatus, listFailure.responseBody, listFailure.responseHeaders)

    const searchQuery = searchParams.get('query')
    const listedUsernames = accountState[listName].filter((username) => !searchQuery || username.includes(searchQuery))
    return route.fulfill({ json: accountDirectory.buildUsersPage(listedUsernames, searchParams.get('max_id')) })
  }

  const answerUnfollow = async (route, targetUserId) => {
    const unfollowRequest = route.request()
    if (unfollowRequest.method() !== 'POST') return replyWith(route, 405, {})
    const formFields = Object.fromEntries(new URLSearchParams(unfollowRequest.postData() ?? ''))
    const ajaxRolloutHash = await unfollowRequest.headerValue('x-instagram-ajax')
    const asbdId = await unfollowRequest.headerValue('x-asbd-id')
    if (!hasValidUnfollowTokens(ajaxRolloutHash, asbdId, formFields)) {
      return route.fulfill({ status: 200, contentType: 'text/html', body: FAKE_HOME_PAGE })
    }
    unfollowRequests.push({
      targetUserId,
      csrfToken: await unfollowRequest.headerValue('x-csrftoken'),
      ajaxRolloutHash,
      formFields,
    })
    if (accountState.unfollowFailure) return replyWith(route, accountState.unfollowFailure.httpStatus, accountState.unfollowFailure.responseBody)

    const unfollowedUsername = accountDirectory.findUsernameById(targetUserId)
    accountState.following = accountState.following.filter((username) => username !== unfollowedUsername)
    return replyWith(route, 200, { status: 'ok' })
  }

  const respondToInstagramRequest = async (route) => {
    const requestUrl = new URL(route.request().url())
    if (!requestUrl.pathname.startsWith('/api/')) return route.fulfill({ contentType: 'text/html', body: FAKE_HOME_PAGE })

    const sessionRejection = await rejectRequestWithoutSession(route)
    if (sessionRejection !== null) return sessionRejection

    const friendshipListMatch = requestUrl.pathname.match(FRIENDSHIP_LIST_PATH)
    if (friendshipListMatch) return answerFriendshipList(route, friendshipListMatch, requestUrl.searchParams)

    const unfollowMatch = requestUrl.pathname.match(UNFOLLOW_PATH)
    if (unfollowMatch) return answerUnfollow(route, unfollowMatch[1])

    return replyWith(route, 404, {})
  }

  return {
    unfollowRequests,
    respondToInstagramRequest,
    readUserId: accountDirectory.readUserId,
    startFollowingBack: (username) => accountState.followers.push(username),
    addFollowersMatching: (username, followerCount) =>
      accountState.followers.push(...Array.from({ length: followerCount }, (_, fanIndex) => `${username}.fan${fanIndex}`)),
    keepOnlyMutualFollows: () => {
      accountState.following = accountState.following.filter((username) => accountState.followers.includes(username))
    },
    failListsWith: (httpStatus, responseBody = {}, responseHeaders = {}) => {
      accountState.listFailure = { httpStatus, responseBody, responseHeaders }
    },
    disconnectLists: () => {
      accountState.listsDisconnected = true
    },
    restoreLists: () => {
      accountState.listFailure = null
    },
    failUnfollowsWith: (httpStatus, responseBody = {}) => {
      accountState.unfollowFailure = { httpStatus, responseBody }
    },
  }
}

import { waitMilliseconds } from '../shared/wait-milliseconds.js'

const USERS_PER_PAGE = '50'
const DELAY_BETWEEN_PAGES_MS = 700

const toInstagramUser = (apiUser) => ({
  id: String(apiUser.pk ?? apiUser.id),
  username: apiUser.username,
  fullName: apiUser.full_name ?? '',
  profilePictureUrl: apiUser.profile_pic_url ?? '',
  isVerified: Boolean(apiUser.is_verified),
})

export const createInstagramFriendshipsRepository = (httpClient) => {
  const listEveryUserInPagedList = async (listPath, reportLoadedCount) => {
    const loadedUsers = []
    let nextPageCursor = null

    do {
      const pageQuery = new URLSearchParams({ count: USERS_PER_PAGE })
      if (nextPageCursor) pageQuery.set('max_id', nextPageCursor)

      const usersPage = await httpClient.getJson(`${listPath}?${pageQuery}`)
      loadedUsers.push(...(usersPage.users ?? []).map(toInstagramUser))
      reportLoadedCount(loadedUsers.length)

      nextPageCursor = usersPage.next_max_id ?? null
      if (nextPageCursor) await waitMilliseconds(DELAY_BETWEEN_PAGES_MS)
    } while (nextPageCursor)

    return loadedUsers
  }

  return {
    listFollowers: (userId, reportLoadedCount) =>
      listEveryUserInPagedList(`/api/v1/friendships/${userId}/followers/`, reportLoadedCount),
    listFollowing: (userId, reportLoadedCount) =>
      listEveryUserInPagedList(`/api/v1/friendships/${userId}/following/`, reportLoadedCount),
    unfollow: (targetUserId) =>
      httpClient.postForm(`/api/v1/friendships/destroy/${targetUserId}/`, { user_id: targetUserId }),
  }
}

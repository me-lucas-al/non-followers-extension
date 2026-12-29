import { FollowCheckInconclusiveError } from '../../domain/errors.js'

const MAX_SEARCH_PAGES = 5

export const createFollowerSearch = (readUserPages) => async (loggedUserId, targetUser) => {
  const searchQuery = { query: targetUser.username, search_surface: 'follow_list_page' }
  let searchedPageCount = 0

  for await (const searchPage of readUserPages(`/api/v1/friendships/${loggedUserId}/followers/`, searchQuery)) {
    if (searchPage.users.some((foundUser) => foundUser.id === targetUser.id)) return true

    searchedPageCount += 1
    if (searchPage.hasMorePages && searchedPageCount >= MAX_SEARCH_PAGES) throw new FollowCheckInconclusiveError()
  }

  return false
}

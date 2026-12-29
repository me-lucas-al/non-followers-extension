import { UnexpectedInstagramResponseError, UserListTooLargeError } from '../../domain/errors.js'
import { parseUsersPage } from './instagram-response-parsers.js'

const USERS_PER_PAGE = '50'
const MAX_PAGES = 1000
const BASE_DELAY_BETWEEN_PAGES_MS = 600

const buildPagePath = (listPath, extraQuery, pageCursor) => {
  const pageQuery = new URLSearchParams({ count: USERS_PER_PAGE, ...extraQuery })
  if (pageCursor) pageQuery.set('max_id', pageCursor)
  return `${listPath}?${pageQuery}`
}

const computeDelayBetweenPages = () => BASE_DELAY_BETWEEN_PAGES_MS + Math.random() * BASE_DELAY_BETWEEN_PAGES_MS

export const createUserPagesReader = (httpClient, waitMilliseconds) =>
  async function* readUserPages(listPath, extraQuery = {}) {
    const seenCursors = new Set()
    let pageCursor = null

    for (let pageNumber = 1; pageNumber <= MAX_PAGES; pageNumber += 1) {
      const usersPage = parseUsersPage(await httpClient.getJson(buildPagePath(listPath, extraQuery, pageCursor)))
      const hasMorePages = usersPage.nextPageCursor !== null
      yield { users: usersPage.users, hasMorePages }

      if (!hasMorePages) return
      if (seenCursors.has(usersPage.nextPageCursor)) throw new UnexpectedInstagramResponseError()

      seenCursors.add(usersPage.nextPageCursor)
      pageCursor = usersPage.nextPageCursor
      await waitMilliseconds(computeDelayBetweenPages())
    }

    throw new UserListTooLargeError()
  }

export const createPagedUsersLoader = (readUserPages) => async (listPath, reportLoadedCount) => {
  const usersById = new Map()
  for await (const usersPage of readUserPages(listPath)) {
    usersPage.users.forEach((instagramUser) => usersById.set(instagramUser.id, instagramUser))
    reportLoadedCount(usersById.size)
  }
  return [...usersById.values()]
}

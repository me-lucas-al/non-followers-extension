import { NotLoggedInError } from '../../domain/errors.js'

const decodeCookieValue = (rawCookieValue) => {
  try {
    return decodeURIComponent(rawCookieValue)
  } catch {
    return null
  }
}

const readCookie = (cookieHeader, cookieName) => {
  const cookiePrefix = `${cookieName}=`
  const matchingCookie = cookieHeader
    .split('; ')
    .find((cookieEntry) => cookieEntry.startsWith(cookiePrefix))

  return matchingCookie ? decodeCookieValue(matchingCookie.slice(cookiePrefix.length)) : null
}

export const createInstagramSession = (readDocumentCookies, readWwwClaim) => {
  const getLoggedUserId = () => readCookie(readDocumentCookies(), 'ds_user_id')

  const requireLoggedUserId = () => {
    const loggedUserId = getLoggedUserId()
    if (!loggedUserId) throw new NotLoggedInError()
    return loggedUserId
  }

  return {
    requireLoggedUserId,
    getCsrfToken: () => readCookie(readDocumentCookies(), 'csrftoken'),
    getWwwClaim: () => readWwwClaim() ?? '0',
  }
}

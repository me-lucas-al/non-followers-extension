import { NotLoggedInError } from '../../domain/errors.js'
import { computeJazoest, extractPageTokens } from './instagram-page-tokens.js'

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

export const createInstagramSession = (readDocumentCookies, readWwwClaim, readInlineScriptTexts = () => []) => {
  let cachedPageTokens = { fbDtsg: null, ajaxRolloutHash: null }

  const readPageTokens = () => {
    if (cachedPageTokens.fbDtsg && cachedPageTokens.ajaxRolloutHash) return cachedPageTokens
    const extractedTokens = extractPageTokens(readInlineScriptTexts())
    cachedPageTokens = {
      fbDtsg: cachedPageTokens.fbDtsg ?? extractedTokens.fbDtsg,
      ajaxRolloutHash: cachedPageTokens.ajaxRolloutHash ?? extractedTokens.ajaxRolloutHash,
    }
    return cachedPageTokens
  }

  const getLoggedUserId = () => readCookie(readDocumentCookies(), 'ds_user_id')
  const getCsrfToken = () => readCookie(readDocumentCookies(), 'csrftoken')

  const requireLoggedUserId = () => {
    const loggedUserId = getLoggedUserId()
    if (!loggedUserId) throw new NotLoggedInError()
    return loggedUserId
  }

  const getFbDtsg = () => readPageTokens().fbDtsg
  const getAjaxRolloutHash = () => readPageTokens().ajaxRolloutHash
  const getJazoest = () => computeJazoest(getFbDtsg() ?? getCsrfToken())

  return {
    requireLoggedUserId,
    getCsrfToken,
    getWwwClaim: () => readWwwClaim() ?? '0',
    getFbDtsg,
    getAjaxRolloutHash,
    getJazoest,
  }
}

import { NetworkUnavailableError, UnexpectedInstagramResponseError } from '../../domain/errors.js'
import { buildErrorForFailedResponse } from './instagram-error-for-response.js'

const INSTAGRAM_WEB_APP_ID = '936619743392459'
const INSTAGRAM_ASBD_ID = '359341'

const readJsonBody = async (response) => {
  if (!response.ok) throw await buildErrorForFailedResponse(response)
  try {
    return await response.json()
  } catch {
    throw new UnexpectedInstagramResponseError()
  }
}

const sendOrFailOffline = async (sendRequest, requestUrl, requestInit) => {
  try {
    return await sendRequest(requestUrl, requestInit)
  } catch {
    throw new NetworkUnavailableError()
  }
}

export const createInstagramHttpClient = ({ instagramSession, siteOrigin, sendFetchRequest, sendFetchRequestWithBackoff }) => {
  const buildInstagramHeaders = (extraHeaders) => {
    const ajaxRolloutHash = instagramSession.getAjaxRolloutHash?.()
    return {
      'X-IG-App-ID': INSTAGRAM_WEB_APP_ID,
      'X-ASBD-ID': INSTAGRAM_ASBD_ID,
      'X-IG-WWW-Claim': instagramSession.getWwwClaim(),
      'X-CSRFToken': instagramSession.getCsrfToken() ?? '',
      ...(ajaxRolloutHash ? { 'X-Instagram-AJAX': ajaxRolloutHash } : {}),
      ...extraHeaders,
    }
  }

  const appendSessionFormFields = (formFields) => {
    const fbDtsg = instagramSession.getFbDtsg?.()
    const jazoest = instagramSession.getJazoest?.()
    return {
      ...formFields,
      ...(fbDtsg ? { fb_dtsg: fbDtsg } : {}),
      ...(jazoest ? { jazoest } : {}),
    }
  }

  const requestJson = async (sendRequest, apiPath, { headers, ...requestInit } = {}) => {
    const response = await sendOrFailOffline(sendRequest, new URL(apiPath, siteOrigin).toString(), {
      ...requestInit,
      headers: buildInstagramHeaders(headers),
      credentials: 'same-origin',
    })
    return readJsonBody(response)
  }

  return {
    getJson: (apiPath) => requestJson(sendFetchRequestWithBackoff, apiPath),
    postForm: (apiPath, formFields) =>
      requestJson(sendFetchRequest, apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(appendSessionFormFields(formFields)),
      }),
  }
}

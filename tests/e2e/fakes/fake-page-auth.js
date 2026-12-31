import { FAKE_FB_DTSG, FAKE_JAZOEST, FAKE_ROLLOUT_HASH, LOGGED_USER_ID } from './fake-account-directory.js'

const SESSION_COOKIE = new RegExp(`(?:^|;\\s*)ds_user_id=${LOGGED_USER_ID}(?:;|$)`)
const FAKE_PAGE_TOKENS_SCRIPT = `<script type="application/json">{"define":[["DTSGInitialData",[],{"token":"${FAKE_FB_DTSG}"}],["InstagramWebPushInfo",[],{"rollout_hash":"${FAKE_ROLLOUT_HASH}"}]]}</script>`

export const FAKE_HOME_PAGE = `<!DOCTYPE html><html><head><title>Instagram falso</title>${FAKE_PAGE_TOKENS_SCRIPT}</head><body><h1>Instagram falso</h1></body></html>`

export const hasValidSessionHeaders = (requestHeaders) =>
  Boolean(requestHeaders['x-ig-app-id']) && SESSION_COOKIE.test(requestHeaders.cookie ?? '')

export const hasValidUnfollowTokens = (ajaxRolloutHash, asbdId, formFields) =>
  ajaxRolloutHash === FAKE_ROLLOUT_HASH &&
  Boolean(asbdId) &&
  formFields.fb_dtsg === FAKE_FB_DTSG &&
  formFields.jazoest === FAKE_JAZOEST

import { FAKE_CSRF_TOKEN, LOGGED_USER_ID } from './fake-account-directory.js'

export const FAKE_SESSION_COOKIES = [
  ['ds_user_id', LOGGED_USER_ID],
  ['csrftoken', FAKE_CSRF_TOKEN],
].map(([cookieName, cookieValue]) => ({
  name: cookieName,
  value: cookieValue,
  domain: '.instagram.com',
  path: '/',
  secure: true,
}))

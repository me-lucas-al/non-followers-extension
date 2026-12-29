import { InstagramRequestError } from './instagram-errors.js'

const INSTAGRAM_WEB_APP_ID = '936619743392459'

export const createInstagramHttpClient = (instagramSession) => {
  const buildInstagramHeaders = () => ({
    'X-IG-App-ID': INSTAGRAM_WEB_APP_ID,
    'X-CSRFToken': instagramSession.getCsrfToken() ?? '',
    'X-Requested-With': 'XMLHttpRequest',
  })

  const buildAbsoluteUrl = (apiPath) => new URL(apiPath, window.location.origin).toString()

  const readJsonBody = async (response) => {
    if (!response.ok) throw new InstagramRequestError(response.status)
    return response.json()
  }

  const getJson = async (apiPath) => {
    const response = await fetch(buildAbsoluteUrl(apiPath), {
      headers: buildInstagramHeaders(),
      credentials: 'include',
    })
    return readJsonBody(response)
  }

  const postForm = async (apiPath, formFields) => {
    const response = await fetch(buildAbsoluteUrl(apiPath), {
      method: 'POST',
      headers: { ...buildInstagramHeaders(), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(formFields),
      credentials: 'include',
    })
    return readJsonBody(response)
  }

  return { getJson, postForm }
}

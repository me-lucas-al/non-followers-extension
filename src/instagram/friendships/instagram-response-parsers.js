import { UnexpectedInstagramResponseError, UnfollowRejectedError } from '../../domain/errors.js'

const readApiUserId = (apiUser) => apiUser?.pk ?? apiUser?.id

const isCompleteApiUser = (apiUser) =>
  typeof apiUser?.username === 'string' && apiUser.username !== '' && readApiUserId(apiUser) != null

const toSafeImageUrl = (imageUrl) =>
  typeof imageUrl === 'string' && imageUrl.startsWith('https://') ? imageUrl : ''

const toInstagramUser = (apiUser) => ({
  id: String(readApiUserId(apiUser)),
  username: apiUser.username,
  fullName: typeof apiUser.full_name === 'string' ? apiUser.full_name : '',
  profilePictureUrl: toSafeImageUrl(apiUser.profile_pic_url),
  isVerified: apiUser.is_verified === true,
})

const ensureStatusIsOk = (responseBody) => {
  if (responseBody?.status !== 'ok') throw new UnexpectedInstagramResponseError()
}

export const parseUsersPage = (usersPageBody) => {
  ensureStatusIsOk(usersPageBody)
  if (!Array.isArray(usersPageBody.users)) throw new UnexpectedInstagramResponseError()

  return {
    users: usersPageBody.users.filter(isCompleteApiUser).map(toInstagramUser),
    nextPageCursor: usersPageBody.next_max_id ? String(usersPageBody.next_max_id) : null,
  }
}

export const ensureUnfollowSucceeded = (unfollowBody) => {
  if (unfollowBody?.status !== 'ok') throw new UnfollowRejectedError()
}

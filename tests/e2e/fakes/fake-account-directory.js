export const LOGGED_USER_ID = '1000'
export const FAKE_CSRF_TOKEN = 'fake-csrf-token'

const USERS_PER_PAGE = 2

export const createFakeAccountDirectory = () => {
  const userIdByUsername = new Map()

  const readUserId = (username) => {
    if (!userIdByUsername.has(username)) userIdByUsername.set(username, String(userIdByUsername.size + 1))
    return userIdByUsername.get(username)
  }

  const findUsernameById = (userId) =>
    [...userIdByUsername].find(([, registeredUserId]) => registeredUserId === userId)?.[0]

  const buildApiUser = (username) => ({
    pk: Number(readUserId(username)),
    username,
    full_name: `Pessoa ${username}`,
    profile_pic_url: '',
    is_verified: false,
  })

  const buildUsersPage = (usernames, pageCursor) => {
    const pageStart = Number(pageCursor ?? 0)
    const nextPageStart = pageStart + USERS_PER_PAGE
    return {
      status: 'ok',
      users: usernames.slice(pageStart, nextPageStart).map(buildApiUser),
      ...(nextPageStart < usernames.length ? { next_max_id: String(nextPageStart) } : {}),
    }
  }

  return { readUserId, findUsernameById, buildUsersPage }
}

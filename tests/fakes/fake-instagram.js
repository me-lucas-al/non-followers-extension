export const skipWaiting = async () => {}

export const buildApiUser = (userId) => ({ pk: userId, username: `user${userId}` })

const readCursor = (pagePath) => new URL(pagePath, 'https://example.test').searchParams.get('max_id') ?? 'first'

export const createFakePagedHttpClient = (pagesByCursor) => {
  const requestedPaths = []
  return {
    requestedPaths,
    getJson: async (pagePath) => {
      requestedPaths.push(pagePath)
      return pagesByCursor[readCursor(pagePath)]
    },
  }
}

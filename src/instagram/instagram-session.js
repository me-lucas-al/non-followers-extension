const readCookie = (cookieName) => {
  const cookiePrefix = `${cookieName}=`
  const matchingCookie = document.cookie
    .split('; ')
    .find((cookieEntry) => cookieEntry.startsWith(cookiePrefix))

  return matchingCookie ? decodeURIComponent(matchingCookie.slice(cookiePrefix.length)) : null
}

export const createInstagramSession = () => ({
  getLoggedUserId: () => readCookie('ds_user_id'),
  getCsrfToken: () => readCookie('csrftoken'),
})

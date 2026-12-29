const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504])
const MAX_ATTEMPTS = 4
const BASE_BACKOFF_MS = 5000
const MAX_JITTER_MS = 1000
const MAX_BACKOFF_MS = 60000

const computeBackoffDelay = (attemptIndex, retryAfterHeader) => {
  const retryAfterSeconds = Number(retryAfterHeader)
  if (retryAfterSeconds > 0) return retryAfterSeconds * 1000
  return BASE_BACKOFF_MS * 2 ** attemptIndex + Math.random() * MAX_JITTER_MS
}

export const createFetchWithBackoff = (sendFetchRequest, waitMilliseconds) => async (requestUrl, requestInit) => {
  for (let attemptIndex = 0; ; attemptIndex += 1) {
    const response = await sendFetchRequest(requestUrl, requestInit)
    const isLastAttempt = attemptIndex === MAX_ATTEMPTS - 1
    if (!RETRYABLE_STATUSES.has(response.status) || isLastAttempt) return response

    const backoffDelay = computeBackoffDelay(attemptIndex, response.headers.get('Retry-After'))
    if (backoffDelay > MAX_BACKOFF_MS) return response
    await waitMilliseconds(backoffDelay)
  }
}

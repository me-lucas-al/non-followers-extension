import {
  ActionBlockedError,
  InstagramRequestError,
  RateLimitedError,
  SessionExpiredError,
} from '../../domain/errors.js'

const SESSION_REJECTED_STATUSES = new Set([401, 403])
const ACTION_BLOCK_MARKERS = ['feedback_required', 'checkpoint_required', 'spam', 'challenge_required']

const readErrorBody = async (response) => {
  try {
    return await response.json()
  } catch {
    return null
  }
}

const isActionBlockBody = (errorBody) =>
  errorBody?.spam === true ||
  ACTION_BLOCK_MARKERS.some((blockMarker) => [errorBody?.message, errorBody?.error_type].includes(blockMarker))

export const buildErrorForFailedResponse = async (response) => {
  if (response.status === 429) return new RateLimitedError()
  if (SESSION_REJECTED_STATUSES.has(response.status)) return new SessionExpiredError()
  if (isActionBlockBody(await readErrorBody(response))) return new ActionBlockedError()
  return new InstagramRequestError(response.status)
}

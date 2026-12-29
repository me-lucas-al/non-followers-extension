import {
  ActionBlockedError,
  FollowCheckInconclusiveError,
  FollowsBackError,
  RateLimitedError,
  SessionExpiredError,
} from '../domain/errors.js'

const describeUnfollowFailure = (unfollowError) => {
  if (unfollowError instanceof RateLimitedError) return 'Limite atingido, espere'
  if (unfollowError instanceof SessionExpiredError) return 'Sessão expirada'
  if (unfollowError instanceof ActionBlockedError) return 'Bloqueado, pausado 2h'
  if (unfollowError instanceof FollowCheckInconclusiveError) return 'Não confirmado, mantido'
  return 'Erro, tentar de novo'
}

export const showUnfollowPending = (unfollowButton) => {
  unfollowButton.disabled = true
  unfollowButton.textContent = 'Na fila…'
}

export const showUnfollowDone = (unfollowButton) => {
  unfollowButton.textContent = 'Deixou de seguir'
  unfollowButton.classList.add('done')
}

export const showUnfollowFailed = (unfollowButton, unfollowError) => {
  if (unfollowError instanceof FollowsBackError) {
    unfollowButton.textContent = 'Te segue, mantido'
    return
  }

  unfollowButton.disabled = false
  unfollowButton.textContent = describeUnfollowFailure(unfollowError)
}

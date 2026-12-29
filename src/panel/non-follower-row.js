import { buildElement } from '../shared/build-element.js'

const showUnfollowPending = (unfollowButton) => {
  unfollowButton.disabled = true
  unfollowButton.textContent = 'Saindo…'
}

const showUnfollowDone = (unfollowButton) => {
  unfollowButton.textContent = 'Deixou de seguir'
  unfollowButton.classList.add('done')
}

const showUnfollowFailed = (unfollowButton) => {
  unfollowButton.disabled = false
  unfollowButton.textContent = 'Erro, tentar de novo'
}

const buildProfileLink = (nonFollower) => {
  const verifiedMark = nonFollower.isVerified ? ' ✔' : ''
  return buildElement('a', { className: 'profile-link', attributes: { href: `/${nonFollower.username}/`, target: '_blank' } }, [
    buildElement('img', { className: 'avatar', attributes: { src: nonFollower.profilePictureUrl, alt: '' } }),
    buildElement('span', { className: 'names' }, [
      buildElement('strong', { text: `@${nonFollower.username}${verifiedMark}` }),
      buildElement('small', { text: nonFollower.fullName }),
    ]),
  ])
}

export const buildNonFollowerRow = (nonFollower, onUnfollowRequested) => {
  const unfollowButton = buildElement('button', {
    className: 'unfollow-button',
    text: 'Deixar de seguir',
    attributes: { type: 'button' },
  })

  const unfollowFromRow = async () => {
    showUnfollowPending(unfollowButton)
    try {
      await onUnfollowRequested(nonFollower.id)
      showUnfollowDone(unfollowButton)
    } catch {
      showUnfollowFailed(unfollowButton)
    }
  }
  unfollowButton.addEventListener('click', unfollowFromRow)

  return buildElement('li', { className: 'user-row' }, [buildProfileLink(nonFollower), unfollowButton])
}

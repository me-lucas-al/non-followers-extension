import { buildElement } from '../shared/build-element.js'
import { showUnfollowDone, showUnfollowFailed, showUnfollowPending } from './unfollow-button-states.js'

const buildAvatar = (profilePictureUrl) => {
  const avatarAttributes = profilePictureUrl ? { src: profilePictureUrl, alt: '', loading: 'lazy' } : { alt: '' }
  return buildElement('img', { className: 'avatar', attributes: avatarAttributes })
}

const buildProfileLink = (nonFollower) => {
  const verifiedMark = nonFollower.isVerified ? ' ✔' : ''
  const profileUrl = `/${encodeURIComponent(nonFollower.username)}/`

  return buildElement('a', {
    className: 'profile-link',
    attributes: { href: profileUrl, target: '_blank', rel: 'noopener noreferrer' },
  }, [
    buildAvatar(nonFollower.profilePictureUrl),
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
      await onUnfollowRequested(nonFollower)
      showUnfollowDone(unfollowButton)
    } catch (unfollowError) {
      showUnfollowFailed(unfollowButton, unfollowError)
    }
  }
  unfollowButton.addEventListener('click', unfollowFromRow)

  return buildElement('li', { className: 'user-row' }, [buildProfileLink(nonFollower), unfollowButton])
}

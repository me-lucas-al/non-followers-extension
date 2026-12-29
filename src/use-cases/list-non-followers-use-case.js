import { NotLoggedInError } from '../instagram/instagram-errors.js'

export class ListNonFollowersUseCase {
  constructor(friendshipsRepository, instagramSession) {
    this.friendshipsRepository = friendshipsRepository
    this.instagramSession = instagramSession
  }

  async listNonFollowers(reportProgress) {
    const loggedUserId = this.instagramSession.getLoggedUserId()
    if (!loggedUserId) throw new NotLoggedInError()

    const followedUsers = await this.friendshipsRepository.listFollowing(loggedUserId, (loadedCount) =>
      reportProgress({ stage: 'following', loadedCount }),
    )
    const followers = await this.friendshipsRepository.listFollowers(loggedUserId, (loadedCount) =>
      reportProgress({ stage: 'followers', loadedCount }),
    )

    const followerIds = new Set(followers.map((follower) => follower.id))
    return followedUsers.filter((followedUser) => !followerIds.has(followedUser.id))
  }
}

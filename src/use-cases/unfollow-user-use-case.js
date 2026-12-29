import { FollowsBackError } from '../domain/errors.js'

export class UnfollowUserUseCase {
  constructor(friendshipsRepository, instagramSession, enqueueUnfollow) {
    this.friendshipsRepository = friendshipsRepository
    this.instagramSession = instagramSession
    this.enqueueUnfollow = enqueueUnfollow
  }

  unfollowUser(targetUser) {
    return this.enqueueUnfollow(() => this.unfollowUnlessFollowsBack(targetUser))
  }

  async unfollowUnlessFollowsBack(targetUser) {
    const loggedUserId = this.instagramSession.requireLoggedUserId()

    const followsBack = await this.friendshipsRepository.checkFollowsBack(loggedUserId, targetUser)
    if (followsBack) throw new FollowsBackError()

    await this.friendshipsRepository.unfollow(targetUser.id)
  }
}

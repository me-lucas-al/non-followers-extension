export class UnfollowUserUseCase {
  constructor(friendshipsRepository) {
    this.friendshipsRepository = friendshipsRepository
  }

  async unfollowUser(targetUserId) {
    const unfollowResponse = await this.friendshipsRepository.unfollow(targetUserId)
    if (unfollowResponse.status !== 'ok') throw new Error('Não foi possível deixar de seguir.')
  }
}

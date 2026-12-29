import { ensureUnfollowSucceeded } from './instagram-response-parsers.js'

export const createInstagramFriendshipsRepository = ({ httpClient, loadEveryUserInList, checkFollowsBack }) => ({
  listFollowers: (userId, reportLoadedCount) =>
    loadEveryUserInList(`/api/v1/friendships/${userId}/followers/`, reportLoadedCount),
  listFollowing: (userId, reportLoadedCount) =>
    loadEveryUserInList(`/api/v1/friendships/${userId}/following/`, reportLoadedCount),
  checkFollowsBack,
  unfollow: async (targetUserId) =>
    ensureUnfollowSucceeded(
      await httpClient.postForm(`/api/v1/friendships/destroy/${targetUserId}/`, {
        user_id: targetUserId,
        container_module: 'profile',
      }),
    ),
})

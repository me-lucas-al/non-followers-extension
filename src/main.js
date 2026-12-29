import { createInstagramSession } from './instagram/instagram-session.js'
import { createInstagramHttpClient } from './instagram/instagram-http-client.js'
import { createInstagramFriendshipsRepository } from './instagram/instagram-friendships-repository.js'
import { ListNonFollowersUseCase } from './use-cases/list-non-followers-use-case.js'
import { UnfollowUserUseCase } from './use-cases/unfollow-user-use-case.js'
import { createPanelHost } from './panel/panel-host.js'
import { NonFollowersPanelController } from './panel/non-followers-panel-controller.js'

let panelHost = null

const mountNonFollowersPanel = () => {
  const instagramSession = createInstagramSession()
  const httpClient = createInstagramHttpClient(instagramSession)
  const friendshipsRepository = createInstagramFriendshipsRepository(httpClient)
  const mountedPanelHost = createPanelHost()

  const panelController = new NonFollowersPanelController({
    panelBody: mountedPanelHost.panelBody,
    listNonFollowersUseCase: new ListNonFollowersUseCase(friendshipsRepository, instagramSession),
    unfollowUserUseCase: new UnfollowUserUseCase(friendshipsRepository),
  })
  panelController.showStartScreen()

  return mountedPanelHost
}

export const toggleNonFollowersPanel = () => {
  if (!panelHost) {
    panelHost = mountNonFollowersPanel()
    return
  }

  panelHost.toggleVisibility()
}

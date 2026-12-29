import {
  renderErrorScreen,
  renderNonFollowersList,
  renderProgressScreen,
  renderStartScreen,
} from './panel-screens.js'

const readErrorMessage = (caughtError) =>
  caughtError instanceof Error ? caughtError.message : 'Erro inesperado. Tente de novo.'

export class NonFollowersPanelController {
  constructor({ panelBody, listNonFollowersUseCase, unfollowUserUseCase }) {
    this.panelBody = panelBody
    this.listNonFollowersUseCase = listNonFollowersUseCase
    this.unfollowUserUseCase = unfollowUserUseCase
  }

  showStartScreen() {
    renderStartScreen(this.panelBody, () => this.loadNonFollowers())
  }

  async loadNonFollowers() {
    renderProgressScreen(this.panelBody, { stage: 'following', loadedCount: 0 })
    try {
      const nonFollowers = await this.listNonFollowersUseCase.listNonFollowers((progress) =>
        renderProgressScreen(this.panelBody, progress),
      )
      renderNonFollowersList(this.panelBody, nonFollowers, {
        onUnfollowRequested: (targetUserId) => this.unfollowUserUseCase.unfollowUser(targetUserId),
        onReanalyze: () => this.loadNonFollowers(),
      })
    } catch (caughtError) {
      renderErrorScreen(this.panelBody, readErrorMessage(caughtError), () => this.loadNonFollowers())
    }
  }
}

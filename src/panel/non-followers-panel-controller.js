const readErrorMessage = (caughtError) =>
  caughtError instanceof Error ? caughtError.message : 'Erro inesperado. Tente de novo.'

export class NonFollowersPanelController {
  constructor({ panelBody, panelScreens, listNonFollowersUseCase, unfollowUserUseCase }) {
    this.panelBody = panelBody
    this.panelScreens = panelScreens
    this.listNonFollowersUseCase = listNonFollowersUseCase
    this.unfollowUserUseCase = unfollowUserUseCase
  }

  showStartScreen() {
    this.panelScreens.renderStartScreen(this.panelBody, () => this.loadNonFollowers())
  }

  async loadNonFollowers() {
    this.panelScreens.renderProgressScreen(this.panelBody, { stage: 'following', loadedCount: 0 })
    try {
      const nonFollowers = await this.listNonFollowersUseCase.listNonFollowers((progress) =>
        this.panelScreens.renderProgressScreen(this.panelBody, progress),
      )
      this.panelScreens.renderNonFollowersList(this.panelBody, nonFollowers, {
        onUnfollowRequested: (targetUser) => this.unfollowUserUseCase.unfollowUser(targetUser),
        onReanalyze: () => this.loadNonFollowers(),
      })
    } catch (caughtError) {
      this.panelScreens.renderErrorScreen(this.panelBody, readErrorMessage(caughtError), () =>
        this.loadNonFollowers(),
      )
    }
  }
}

import { buildUseCases } from './composition/build-use-cases.js'
import { createPanelHost } from './panel/panel-host.js'
import * as panelScreens from './panel/panel-screens.js'
import { NonFollowersPanelController } from './panel/non-followers-panel-controller.js'

let useCases = null
let panelHost = null

const mountNonFollowersPanel = () => {
  useCases ??= buildUseCases()
  const mountedPanelHost = createPanelHost((extensionPath) => chrome.runtime.getURL(extensionPath))

  new NonFollowersPanelController({
    panelBody: mountedPanelHost.panelBody,
    panelScreens,
    ...useCases,
  }).showStartScreen()

  return mountedPanelHost
}

export const toggleNonFollowersPanel = () => {
  if (!panelHost?.isMounted()) {
    panelHost = mountNonFollowersPanel()
    return
  }

  panelHost.toggleVisibility()
}

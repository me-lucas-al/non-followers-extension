const readExtensionServiceWorker = async (browserContext) => {
  const [runningServiceWorker] = browserContext.serviceWorkers()
  return runningServiceWorker ?? browserContext.waitForEvent('serviceworker')
}

export const clickToolbarIcon = async (browserContext, clickedPage) => {
  const extensionServiceWorker = await readExtensionServiceWorker(browserContext)
  await clickedPage.bringToFront()
  await extensionServiceWorker.evaluate(async () => {
    const [clickedTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true })
    if (!clickedTab) throw new Error('Nenhuma aba ativa para receber o clique no ícone.')
    chrome.action.onClicked.dispatch(clickedTab)
  })
}

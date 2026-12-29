;(async () => {
  if (globalThis.nonFollowersPanelIsLoading) return
  globalThis.nonFollowersPanelIsLoading = true

  try {
    const { toggleNonFollowersPanel } = await import(chrome.runtime.getURL('src/main.js'))
    toggleNonFollowersPanel()
  } catch (panelLoadError) {
    console.error('[Quem não me segue de volta] Falha ao abrir o painel:', panelLoadError)
    chrome.runtime.sendMessage({ type: 'panel-load-failed' })
  } finally {
    globalThis.nonFollowersPanelIsLoading = false
  }
})()

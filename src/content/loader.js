;(async () => {
  const { toggleNonFollowersPanel } = await import(chrome.runtime.getURL('src/main.js'))
  toggleNonFollowersPanel()
})()

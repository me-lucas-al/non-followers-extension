const INSTAGRAM_HOME_URL = 'https://www.instagram.com/'

const isInstagramTab = (tab) => Boolean(tab.url?.startsWith(INSTAGRAM_HOME_URL))

const openNonFollowersPanel = async (tab) => {
  if (!isInstagramTab(tab)) {
    await chrome.tabs.create({ url: INSTAGRAM_HOME_URL })
    return
  }

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['src/content/loader.js'],
  })
}

chrome.action.onClicked.addListener(openNonFollowersPanel)

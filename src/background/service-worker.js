const INSTAGRAM_HOME_URL = 'https://www.instagram.com/'
const ERROR_BADGE_DURATION_MS = 4000

const isInstagramTab = (tab) => Boolean(tab.url?.startsWith(INSTAGRAM_HOME_URL))

const flashErrorBadge = async (tabId) => {
  await chrome.action.setBadgeBackgroundColor({ color: '#c62828', tabId })
  await chrome.action.setBadgeText({ text: '!', tabId })
  setTimeout(() => chrome.action.setBadgeText({ text: '', tabId }), ERROR_BADGE_DURATION_MS)
}

const openNonFollowersPanel = async (tab) => {
  if (!isInstagramTab(tab)) {
    await chrome.tabs.create({ url: INSTAGRAM_HOME_URL })
    return
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['src/content/loader.js'],
    })
  } catch (injectionError) {
    console.error('[Quem não me segue de volta] Falha ao injetar o painel:', injectionError)
    await flashErrorBadge(tab.id)
  }
}

const flashBadgeWhenPanelFails = (message, sender) => {
  if (message?.type !== 'panel-load-failed' || !sender.tab?.id) return
  flashErrorBadge(sender.tab.id).catch((badgeError) =>
    console.error('[Quem não me segue de volta] Falha ao mostrar o aviso:', badgeError),
  )
}

chrome.action.onClicked.addListener(openNonFollowersPanel)
chrome.runtime.onMessage.addListener(flashBadgeWhenPanelFails)

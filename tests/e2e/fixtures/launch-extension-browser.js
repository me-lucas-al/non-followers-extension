import { chromium } from '@playwright/test'

export const INSTAGRAM_HOME_URL = 'https://www.instagram.com/'

export const launchBrowserWithExtension = async ({ extensionDirectory, fakeInstagram, viewport }) => {
  const browserContext = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    ...(viewport ? { viewport } : {}),
    args: [`--disable-extensions-except=${extensionDirectory}`, `--load-extension=${extensionDirectory}`],
  })
  await browserContext.route(/^https?:\/\//, (route) => route.abort('blockedbyclient'))
  await browserContext.route(`${INSTAGRAM_HOME_URL}**`, fakeInstagram.respondToInstagramRequest)
  return browserContext
}

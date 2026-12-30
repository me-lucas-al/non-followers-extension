import { test as base } from '@playwright/test'
import { rm } from 'node:fs/promises'
import { createFakeInstagram } from '../fakes/fake-instagram.js'
import { FAKE_SESSION_COOKIES } from '../fakes/fake-session-cookies.js'
import { prepareTestExtension } from './prepare-test-extension.js'
import { clickToolbarIcon } from './toolbar-click.js'
import { INSTAGRAM_HOME_URL, launchBrowserWithExtension } from './launch-extension-browser.js'

export { INSTAGRAM_HOME_URL }

export const test = base.extend({
  fakeInstagram: async ({}, use) => {
    await use(createFakeInstagram())
  },
  extensionContext: async ({ fakeInstagram }, use) => {
    const extensionDirectory = await prepareTestExtension()
    try {
      const browserContext = await launchBrowserWithExtension({ extensionDirectory, fakeInstagram })
      try {
        await use(browserContext)
      } finally {
        await browserContext.close()
      }
    } finally {
      await rm(extensionDirectory, { recursive: true, force: true })
    }
  },
  toolbarIcon: async ({ extensionContext }, use) => {
    await use({ click: (clickedPage) => clickToolbarIcon(extensionContext, clickedPage) })
  },
  openNonFollowersPanel: async ({ extensionContext, toolbarIcon }, use) => {
    await use(async ({ withSessionCookies = true } = {}) => {
      if (withSessionCookies) await extensionContext.addCookies(FAKE_SESSION_COOKIES)
      const instagramPage = await extensionContext.newPage()
      await instagramPage.goto(INSTAGRAM_HOME_URL)
      await toolbarIcon.click(instagramPage)
      return instagramPage
    })
  },
})

export { expect } from '@playwright/test'

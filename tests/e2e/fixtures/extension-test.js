import { test as base, chromium } from '@playwright/test'
import { rm } from 'node:fs/promises'
import { createFakeInstagram } from '../fakes/fake-instagram.js'
import { FAKE_CSRF_TOKEN, LOGGED_USER_ID } from '../fakes/fake-account-directory.js'
import { prepareTestExtension } from './prepare-test-extension.js'
import { clickToolbarIcon } from './toolbar-click.js'

export const INSTAGRAM_HOME_URL = 'https://www.instagram.com/'

const SESSION_COOKIES = [['ds_user_id', LOGGED_USER_ID], ['csrftoken', FAKE_CSRF_TOKEN]].map(([cookieName, cookieValue]) => ({
  name: cookieName,
  value: cookieValue,
  domain: '.instagram.com',
  path: '/',
  secure: true,
}))

const launchContextWithExtension = async (extensionDirectory, fakeInstagram) => {
  const browserContext = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: [`--disable-extensions-except=${extensionDirectory}`, `--load-extension=${extensionDirectory}`],
  })
  await browserContext.route(/^https?:\/\//, (route) => route.abort('blockedbyclient'))
  await browserContext.route(`${INSTAGRAM_HOME_URL}**`, fakeInstagram.respondToInstagramRequest)
  return browserContext
}

export const test = base.extend({
  fakeInstagram: async ({}, use) => {
    await use(createFakeInstagram())
  },
  extensionContext: async ({ fakeInstagram }, use) => {
    const extensionDirectory = await prepareTestExtension()
    try {
      const browserContext = await launchContextWithExtension(extensionDirectory, fakeInstagram)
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
      if (withSessionCookies) await extensionContext.addCookies(SESSION_COOKIES)
      const instagramPage = await extensionContext.newPage()
      await instagramPage.goto(INSTAGRAM_HOME_URL)
      await toolbarIcon.click(instagramPage)
      return instagramPage
    })
  },
})

export { expect } from '@playwright/test'

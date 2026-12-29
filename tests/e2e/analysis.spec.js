import { test, expect, INSTAGRAM_HOME_URL } from './fixtures/extension-test.js'
import { analyseNonFollowers, clickPanelButton, findPanel, findRowsOf } from './fixtures/panel-locators.js'

test('lists only the accounts that do not follow back across every page', async ({ openNonFollowersPanel }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)

  await expect(findRowsOf(instagramPage)).toHaveText([/@alice/, /@carol/])
})

test('says everybody follows back when nobody is missing', async ({ openNonFollowersPanel, fakeInstagram }) => {
  fakeInstagram.keepOnlyMutualFollows()

  await analyseNonFollowers(openNonFollowersPanel, 'Todo mundo que você segue te segue de volta.')
})

test('asks to log in when there is no Instagram session', async ({ openNonFollowersPanel }) => {
  const instagramPage = await openNonFollowersPanel({ withSessionCookies: false })

  await clickPanelButton(instagramPage, 'Analisar')

  await expect(findPanel(instagramPage).getByText('Faça login no Instagram antes de analisar.')).toBeVisible()
})

test('shows the expired session and recovers on retry', async ({ openNonFollowersPanel, fakeInstagram }) => {
  fakeInstagram.failListsWith(401)
  const instagramPage = await openNonFollowersPanel()

  await clickPanelButton(instagramPage, 'Analisar')
  await expect(findPanel(instagramPage).getByText(/Sua sessão do Instagram expirou/)).toBeVisible()
  fakeInstagram.restoreLists()
  await clickPanelButton(instagramPage, 'Tentar de novo')

  await expect(findRowsOf(instagramPage)).toHaveCount(2)
})

test('stops with a clear message when Instagram answers in an unexpected format', async ({ openNonFollowersPanel, fakeInstagram }) => {
  fakeInstagram.failListsWith(200, { status: 'fail' })

  await expectAnalysisErrorMessage(openNonFollowersPanel, /formato inesperado/)
})

const expectAnalysisErrorMessage = async (openNonFollowersPanel, expectedMessage) => {
  const instagramPage = await openNonFollowersPanel()
  await clickPanelButton(instagramPage, 'Analisar')
  await expect(findPanel(instagramPage).getByText(expectedMessage)).toBeVisible()
}

test('explains the rate limit when Instagram throttles the lists', async ({ openNonFollowersPanel, fakeInstagram }) => {
  fakeInstagram.failListsWith(429, {}, { 'Retry-After': '120' })

  await expectAnalysisErrorMessage(openNonFollowersPanel, /limitou as requisições/)
})

test('explains when the connection to Instagram is lost', async ({ openNonFollowersPanel, fakeInstagram }) => {
  fakeInstagram.disconnectLists()

  await expectAnalysisErrorMessage(openNonFollowersPanel, /Sem conexão com o Instagram/)
})

test('toggles the panel on repeated toolbar clicks', async ({ openNonFollowersPanel, toolbarIcon }) => {
  const instagramPage = await openNonFollowersPanel()
  await expect(findPanel(instagramPage)).toBeVisible()

  await toolbarIcon.click(instagramPage)
  await expect(instagramPage.locator('#non-followers-extension-root')).toHaveCount(1)
  await expect(findPanel(instagramPage)).toBeHidden()

  await toolbarIcon.click(instagramPage)
  await expect(findPanel(instagramPage)).toBeVisible()
})

test('opens Instagram when the toolbar icon is clicked on another site', async ({ extensionContext, toolbarIcon }) => {
  const otherSitePage = await extensionContext.newPage()
  await otherSitePage.route('https://example.test/', (route) => route.fulfill({ contentType: 'text/html', body: '<p>outro site</p>' }))
  await otherSitePage.goto('https://example.test/')

  const [instagramPage] = await Promise.all([extensionContext.waitForEvent('page'), toolbarIcon.click(otherSitePage)])

  await expect(instagramPage).toHaveURL(INSTAGRAM_HOME_URL)
})

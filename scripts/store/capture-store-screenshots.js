import { mkdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createFakeInstagram } from '../../tests/e2e/fakes/fake-instagram.js'
import { FAKE_SESSION_COOKIES } from '../../tests/e2e/fakes/fake-session-cookies.js'
import { prepareTestExtension } from '../../tests/e2e/fixtures/prepare-test-extension.js'
import { INSTAGRAM_HOME_URL, launchBrowserWithExtension } from '../../tests/e2e/fixtures/launch-extension-browser.js'
import { clickToolbarIcon } from '../../tests/e2e/fixtures/toolbar-click.js'
import { clickPanelButton, clickUnfollowButtonOf, findPanel, findUnfollowButtonOf } from '../../tests/e2e/fixtures/panel-locators.js'
import { showStoreCaption } from './store-caption.js'

const SCREENSHOTS_DIRECTORY = fileURLToPath(new URL('../../store/screenshots/', import.meta.url))
const STORE_SCREENSHOT_SIZE = { width: 1280, height: 800 }
const UNFOLLOW_OUTCOME_TIMEOUT_MS = 30000
const ANALYSE_BUTTON = 'Analisar'
const FAKE_ANALYSIS_SUMMARY = '2 contas não te seguem de volta.'
const FOLLOWS_BACK_LABEL = 'Te segue, mantido'

const LIST_CAPTION = ['Veja quem não te segue de volta', 'Compara quem você segue com quem te segue, direto no Instagram.']
const UNFOLLOW_CAPTION = ['Deixe de seguir com segurança', 'Confere de novo antes de cada unfollow e respeita os limites do Instagram.']

const captureStoreScreenshots = async (browserContext, fakeInstagram) => {
  const instagramPage = await browserContext.newPage()
  await instagramPage.goto(INSTAGRAM_HOME_URL)
  await clickToolbarIcon(browserContext, instagramPage)

  await clickPanelButton(instagramPage, ANALYSE_BUTTON)
  await findPanel(instagramPage).getByText(FAKE_ANALYSIS_SUMMARY).waitFor()
  await showStoreCaption(instagramPage, ...LIST_CAPTION)
  await instagramPage.screenshot({ path: `${SCREENSHOTS_DIRECTORY}1-lista.png` })

  fakeInstagram.startFollowingBack('carol')
  await clickUnfollowButtonOf(instagramPage, 'alice')
  await clickUnfollowButtonOf(instagramPage, 'carol')
  await findUnfollowButtonOf(instagramPage, 'carol').getByText(FOLLOWS_BACK_LABEL).waitFor({ timeout: UNFOLLOW_OUTCOME_TIMEOUT_MS })
  await showStoreCaption(instagramPage, ...UNFOLLOW_CAPTION)
  await instagramPage.screenshot({ path: `${SCREENSHOTS_DIRECTORY}2-deixar-de-seguir.png` })
}

const extensionDirectory = await prepareTestExtension()
try {
  const fakeInstagram = createFakeInstagram()
  const browserContext = await launchBrowserWithExtension({ extensionDirectory, fakeInstagram, viewport: STORE_SCREENSHOT_SIZE })
  try {
    await browserContext.addCookies(FAKE_SESSION_COOKIES)
    await mkdir(SCREENSHOTS_DIRECTORY, { recursive: true })
    await captureStoreScreenshots(browserContext, fakeInstagram)
    console.log(`Screenshots salvas em ${SCREENSHOTS_DIRECTORY}`)
  } finally {
    await browserContext.close()
  }
} finally {
  await rm(extensionDirectory, { recursive: true, force: true })
}

import { test, expect } from './fixtures/extension-test.js'
import {
  FAKE_CSRF_TOKEN,
  FAKE_FB_DTSG,
  FAKE_JAZOEST,
  FAKE_ROLLOUT_HASH,
} from './fakes/fake-account-directory.js'
import {
  analyseNonFollowers,
  clickPanelButton,
  clickUnfollowButtonOf,
  findPanel,
  findUnfollowButtonOf,
} from './fixtures/panel-locators.js'

test('unfollows a non-follower with a csrf protected POST', async ({ openNonFollowersPanel, fakeInstagram }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)
  const aliceId = fakeInstagram.readUserId('alice')

  await clickUnfollowButtonOf(instagramPage, 'alice')
  await expect(findUnfollowButtonOf(instagramPage, 'alice')).toHaveText('Deixou de seguir')

  expect(fakeInstagram.unfollowRequests).toEqual([
    {
      targetUserId: aliceId,
      csrfToken: FAKE_CSRF_TOKEN,
      ajaxRolloutHash: FAKE_ROLLOUT_HASH,
      formFields: {
        user_id: aliceId,
        container_module: 'profile',
        fb_dtsg: FAKE_FB_DTSG,
        jazoest: FAKE_JAZOEST,
      },
    },
  ])
  await clickPanelButton(instagramPage, 'Analisar de novo')
  await expect(findPanel(instagramPage).getByText('1 conta não te segue de volta.')).toBeVisible()
})

test('keeps an account found on a later page of the follower search', async ({ openNonFollowersPanel, fakeInstagram }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)
  fakeInstagram.startFollowingBack('carol')

  await clickUnfollowButtonOf(instagramPage, 'carol')
  await expect(findUnfollowButtonOf(instagramPage, 'carol')).toHaveText('Te segue, mantido')
  expect(fakeInstagram.unfollowRequests).toEqual([])
})

test('keeps the account when the follower search is too long to conclude', async ({ openNonFollowersPanel, fakeInstagram }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)
  fakeInstagram.addFollowersMatching('alice', 12)

  await clickUnfollowButtonOf(instagramPage, 'alice')
  await expect(findUnfollowButtonOf(instagramPage, 'alice')).toHaveText('Não confirmado, mantido', { timeout: 20000 })
  expect(fakeInstagram.unfollowRequests).toEqual([])
})

test('pauses the queue after a rate limit without retrying the unfollow', async ({ openNonFollowersPanel, fakeInstagram }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)
  fakeInstagram.failUnfollowsWith(429)

  await clickUnfollowButtonOf(instagramPage, 'alice')
  await expect(findUnfollowButtonOf(instagramPage, 'alice')).toHaveText('Limite atingido, espere')
  await clickUnfollowButtonOf(instagramPage, 'carol')
  await expect(findUnfollowButtonOf(instagramPage, 'carol')).toHaveText('Limite atingido, espere')

  expect(fakeInstagram.unfollowRequests).toHaveLength(1)
})

test('pauses for hours when Instagram blocks the action', async ({ openNonFollowersPanel, fakeInstagram }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)
  fakeInstagram.failUnfollowsWith(400, { message: 'feedback_required' })

  await clickUnfollowButtonOf(instagramPage, 'alice')
  await expect(findUnfollowButtonOf(instagramPage, 'alice')).toHaveText('Bloqueado, pausado 2h')
})

test('lets the user retry when Instagram rejects the unfollow', async ({ openNonFollowersPanel, fakeInstagram }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)
  fakeInstagram.failUnfollowsWith(200, { status: 'fail' })

  await clickUnfollowButtonOf(instagramPage, 'alice')
  await expect(findUnfollowButtonOf(instagramPage, 'alice')).toHaveText('Erro, tentar de novo')
  await expect(findUnfollowButtonOf(instagramPage, 'alice')).toBeEnabled()
})

test('pauses the queue when the session expires during an unfollow', async ({ openNonFollowersPanel, fakeInstagram }) => {
  const instagramPage = await analyseNonFollowers(openNonFollowersPanel)
  fakeInstagram.failUnfollowsWith(403)

  await clickUnfollowButtonOf(instagramPage, 'alice')
  await expect(findUnfollowButtonOf(instagramPage, 'alice')).toHaveText('Sessão expirada')
})

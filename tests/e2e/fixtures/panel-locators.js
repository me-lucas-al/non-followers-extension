import { expect } from '@playwright/test'

export const findPanel = (instagramPage) => instagramPage.getByRole('dialog', { name: 'Não te seguem de volta' })

export const findRowsOf = (instagramPage) => findPanel(instagramPage).getByRole('listitem')

export const findUnfollowButtonOf = (instagramPage, username) =>
  findRowsOf(instagramPage).filter({ hasText: `@${username}` }).getByRole('button')

export const clickUnfollowButtonOf = (instagramPage, username) => findUnfollowButtonOf(instagramPage, username).click()

export const clickPanelButton = (instagramPage, buttonName) =>
  findPanel(instagramPage).getByRole('button', { name: buttonName, exact: true }).click()

export const analyseNonFollowers = async (openNonFollowersPanel, expectedSummary = '2 contas não te seguem de volta.') => {
  const instagramPage = await openNonFollowersPanel()
  await clickPanelButton(instagramPage, 'Analisar')
  await expect(findPanel(instagramPage).getByText(expectedSummary)).toBeVisible()
  return instagramPage
}

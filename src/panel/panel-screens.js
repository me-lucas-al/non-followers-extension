import { buildElement } from '../shared/build-element.js'
import { buildNonFollowerRow } from './non-follower-row.js'

const PROGRESS_LABEL_BY_STAGE = {
  following: 'Carregando quem você segue',
  followers: 'Carregando seus seguidores',
}

const buildActionButton = (label, onClick) => {
  const actionButton = buildElement('button', { className: 'primary-button', text: label, attributes: { type: 'button' } })
  actionButton.addEventListener('click', onClick)
  return actionButton
}

export const renderStartScreen = (panelBody, onStartAnalysis) => {
  panelBody.replaceChildren(
    buildElement('p', { className: 'hint', text: 'Compara quem você segue com quem te segue.' }),
    buildActionButton('Analisar', onStartAnalysis),
  )
}

export const renderProgressScreen = (panelBody, { stage, loadedCount }) => {
  panelBody.replaceChildren(
    buildElement('p', { className: 'hint', text: `${PROGRESS_LABEL_BY_STAGE[stage]}… ${loadedCount}` }),
    buildElement('p', { className: 'hint small', text: 'Contas grandes podem levar alguns minutos.' }),
  )
}

export const renderErrorScreen = (panelBody, errorMessage, onRetry) => {
  panelBody.replaceChildren(
    buildElement('p', { className: 'error-message', text: errorMessage }),
    buildActionButton('Tentar de novo', onRetry),
  )
}

export const renderNonFollowersList = (panelBody, nonFollowers, { onUnfollowRequested, onReanalyze }) => {
  const summary = buildElement('p', {
    className: 'hint',
    text: `${nonFollowers.length} conta(s) não te seguem de volta.`,
  })
  const rows = nonFollowers.map((nonFollower) => buildNonFollowerRow(nonFollower, onUnfollowRequested))

  panelBody.replaceChildren(
    summary,
    buildElement('ul', { className: 'user-list' }, rows),
    buildActionButton('Analisar de novo', onReanalyze),
  )
}

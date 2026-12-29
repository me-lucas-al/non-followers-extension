import { buildElement } from '../shared/build-element.js'

const PANEL_HOST_ID = 'non-followers-extension-root'
const PANEL_STYLESHEET_PATH = 'src/panel/panel.css'

const buildPanelHeader = (closeButton) =>
  buildElement('header', { className: 'panel-header' }, [
    buildElement('h2', { text: 'Não te seguem de volta' }),
    closeButton,
  ])

export const createPanelHost = (resolveExtensionUrl) => {
  document.getElementById(PANEL_HOST_ID)?.remove()

  const hostElement = buildElement('div', { attributes: { id: PANEL_HOST_ID } })
  const shadowRoot = hostElement.attachShadow({ mode: 'closed' })

  const panelBody = buildElement('div', { className: 'panel-body', attributes: { 'aria-live': 'polite' } })
  const closeButton = buildElement('button', {
    className: 'close-button',
    text: '×',
    attributes: { type: 'button', 'aria-label': 'Fechar painel' },
  })
  const panel = buildElement('section', {
    className: 'panel',
    attributes: { role: 'dialog', 'aria-label': 'Não te seguem de volta' },
  }, [buildPanelHeader(closeButton), panelBody])
  panel.hidden = true

  const stylesheetLink = buildElement('link', {
    attributes: { rel: 'stylesheet', href: resolveExtensionUrl(PANEL_STYLESHEET_PATH) },
  })
  const revealPanel = () => {
    panel.hidden = false
  }
  stylesheetLink.addEventListener('load', revealPanel)
  stylesheetLink.addEventListener('error', () => {
    console.error('[Quem não me segue de volta] Falha ao carregar o estilo do painel.')
    revealPanel()
  })

  shadowRoot.append(stylesheetLink, panel)
  document.body.append(hostElement)

  const toggleVisibility = () => {
    panel.hidden = !panel.hidden
  }
  closeButton.addEventListener('click', toggleVisibility)

  return { panelBody, toggleVisibility, isMounted: () => hostElement.isConnected }
}

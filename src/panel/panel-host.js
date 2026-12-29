import { buildElement } from '../shared/build-element.js'

const PANEL_STYLESHEET_PATH = 'src/panel/panel.css'

export const createPanelHost = () => {
  const hostElement = buildElement('div', { attributes: { id: 'non-followers-extension-root' } })
  const shadowRoot = hostElement.attachShadow({ mode: 'open' })

  const panelBody = buildElement('div', { className: 'panel-body' })
  const closeButton = buildElement('button', {
    className: 'close-button',
    text: '×',
    attributes: { type: 'button', 'aria-label': 'Fechar painel' },
  })
  const panel = buildElement('section', { className: 'panel' }, [
    buildElement('header', { className: 'panel-header' }, [
      buildElement('h2', { text: 'Não te seguem de volta' }),
      closeButton,
    ]),
    panelBody,
  ])

  const stylesheetLink = buildElement('link', {
    attributes: { rel: 'stylesheet', href: chrome.runtime.getURL(PANEL_STYLESHEET_PATH) },
  })
  shadowRoot.append(stylesheetLink, panel)
  document.body.append(hostElement)

  const toggleVisibility = () => {
    panel.hidden = !panel.hidden
  }
  closeButton.addEventListener('click', toggleVisibility)

  return { panelBody, toggleVisibility }
}

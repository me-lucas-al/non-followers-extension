import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PROJECT_ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const ENTRIES_OUTSIDE_EXTENSION = new Set([
  '.git',
  '.claude',
  '.smoke',
  '.playwright-mcp',
  'node_modules',
  'tests',
  'test-results',
  'playwright-report',
])
const PANEL_HOST_PATH = 'src/panel/panel-host.js'
const INSTAGRAM_HOST_PERMISSION = 'https://www.instagram.com/*'
const CLOSED_SHADOW_ROOT = "mode: 'closed'"

const readPanelHostWithOpenShadowRoot = async () => {
  const panelHostSource = await readFile(path.join(PROJECT_ROOT, PANEL_HOST_PATH), 'utf8')
  if (!panelHostSource.includes(CLOSED_SHADOW_ROOT)) throw new Error(`${PANEL_HOST_PATH} mudou: ajuste o teste e2e.`)
  return panelHostSource.replace(CLOSED_SHADOW_ROOT, "mode: 'open'")
}

const isExtensionFile = (sourcePath) =>
  !ENTRIES_OUTSIDE_EXTENSION.has(path.relative(PROJECT_ROOT, sourcePath).split(path.sep)[0])

const grantInstagramAccessWithoutToolbarClick = async (extensionDirectory) => {
  const manifestPath = path.join(extensionDirectory, 'manifest.json')
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
  manifest.host_permissions = [...new Set([...(manifest.host_permissions ?? []), INSTAGRAM_HOST_PERMISSION])]
  await writeFile(manifestPath, JSON.stringify(manifest))
}

const copyExtensionForTests = async (extensionDirectory, panelHostWithOpenShadowRoot) => {
  await cp(PROJECT_ROOT, extensionDirectory, { recursive: true, filter: isExtensionFile })
  await writeFile(path.join(extensionDirectory, PANEL_HOST_PATH), panelHostWithOpenShadowRoot)
  await grantInstagramAccessWithoutToolbarClick(extensionDirectory)
}

export const prepareTestExtension = async () => {
  const panelHostWithOpenShadowRoot = await readPanelHostWithOpenShadowRoot()
  const extensionDirectory = await mkdtemp(path.join(tmpdir(), 'non-followers-e2e-'))
  try {
    await copyExtensionForTests(extensionDirectory, panelHostWithOpenShadowRoot)
    return extensionDirectory
  } catch (copyError) {
    await rm(extensionDirectory, { recursive: true, force: true })
    throw copyError
  }
}

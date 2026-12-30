import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildZipArchive } from './zip-archive.js'

const PROJECT_ROOT = fileURLToPath(new URL('../../', import.meta.url))
const EXTENSION_ENTRIES = ['manifest.json', 'src', 'icons']
const OUTPUT_DIRECTORY = path.join(PROJECT_ROOT, 'dist')

const listFilesInside = async (relativePath) => {
  const entryStats = await stat(path.join(PROJECT_ROOT, relativePath))
  if (!entryStats.isDirectory()) return [relativePath]

  const directoryEntries = await readdir(path.join(PROJECT_ROOT, relativePath))
  const nestedFiles = await Promise.all(
    directoryEntries.map((entryName) => listFilesInside(path.posix.join(relativePath, entryName))),
  )
  return nestedFiles.flat()
}

const listExtensionFiles = async () => (await Promise.all(EXTENSION_ENTRIES.map(listFilesInside))).flat().sort()

const readArchiveEntries = (extensionFiles) =>
  Promise.all(
    extensionFiles.map(async (entryName) => ({ entryName, fileContent: await readFile(path.join(PROJECT_ROOT, entryName)) })),
  )

const readExtensionVersion = async () =>
  JSON.parse(await readFile(path.join(PROJECT_ROOT, 'manifest.json'), 'utf8')).version

const packageExtension = async () => {
  const extensionFiles = await listExtensionFiles()
  const archiveEntries = await readArchiveEntries(extensionFiles)
  const archivePath = path.join(OUTPUT_DIRECTORY, `non-followers-extension-${await readExtensionVersion()}.zip`)

  await rm(OUTPUT_DIRECTORY, { recursive: true, force: true })
  await mkdir(OUTPUT_DIRECTORY, { recursive: true })
  await writeFile(archivePath, buildZipArchive(archiveEntries))
  console.log(`${extensionFiles.length} arquivos empacotados em ${archivePath}`)
}

await packageExtension()

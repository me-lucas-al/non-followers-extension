import { test } from 'node:test'
import assert from 'node:assert/strict'
import { crc32, inflateRawSync } from 'node:zlib'
import { buildZipArchive } from '../scripts/packaging/zip-archive.js'

const END_OF_CENTRAL_DIRECTORY_SIZE = 22
const UTF8_FILE_NAMES_FLAG = 0x0800

const readCentralDirectory = (archive) => {
  const endRecordOffset = archive.length - END_OF_CENTRAL_DIRECTORY_SIZE
  assert.equal(archive.readUInt32LE(endRecordOffset), 0x06054b50)
  return {
    entryCount: archive.readUInt16LE(endRecordOffset + 10),
    centralDirectoryOffset: archive.readUInt32LE(endRecordOffset + 16),
  }
}

const readEntryAt = (archive, centralHeaderOffset) => {
  const nameLength = archive.readUInt16LE(centralHeaderOffset + 28)
  const localHeaderOffset = archive.readUInt32LE(centralHeaderOffset + 42)
  const compressedSize = archive.readUInt32LE(centralHeaderOffset + 20)
  const localNameLength = archive.readUInt16LE(localHeaderOffset + 26)
  const contentStart = localHeaderOffset + 30 + localNameLength

  return {
    entryName: archive.toString('utf8', centralHeaderOffset + 46, centralHeaderOffset + 46 + nameLength),
    flags: archive.readUInt16LE(centralHeaderOffset + 8),
    checksum: archive.readUInt32LE(centralHeaderOffset + 16),
    fileContent: inflateRawSync(archive.subarray(contentStart, contentStart + compressedSize)),
    nextCentralHeaderOffset: centralHeaderOffset + 46 + nameLength,
  }
}

test('writes entries that read back with names, flags, checksums and content intact', () => {
  const originalEntries = [
    { entryName: 'manifest.json', fileContent: Buffer.from('{"name":"Quem não me segue de volta"}') },
    { entryName: 'src/panel/painel-ação.css', fileContent: Buffer.from('.panel { display: flex; }'.repeat(20)) },
  ]

  const archive = buildZipArchive(originalEntries)
  const { entryCount, centralDirectoryOffset } = readCentralDirectory(archive)

  assert.equal(entryCount, originalEntries.length)
  let centralHeaderOffset = centralDirectoryOffset
  for (const originalEntry of originalEntries) {
    const readEntry = readEntryAt(archive, centralHeaderOffset)
    assert.equal(readEntry.entryName, originalEntry.entryName)
    assert.equal(readEntry.flags, UTF8_FILE_NAMES_FLAG)
    assert.equal(readEntry.checksum, crc32(originalEntry.fileContent))
    assert.deepEqual(readEntry.fileContent, originalEntry.fileContent)
    centralHeaderOffset = readEntry.nextCentralHeaderOffset
  }
})

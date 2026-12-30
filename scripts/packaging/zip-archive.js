import { crc32, deflateRawSync } from 'node:zlib'

const LOCAL_FILE_SIGNATURE = 0x04034b50
const CENTRAL_DIRECTORY_SIGNATURE = 0x02014b50
const END_OF_CENTRAL_DIRECTORY_SIGNATURE = 0x06054b50
const ZIP_VERSION = 20
const UTF8_FILE_NAMES_FLAG = 0x0800
const DEFLATE_METHOD = 8
const REPRODUCIBLE_DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1

const compressEntry = ({ entryName, fileContent }) => ({
  nameBuffer: Buffer.from(entryName, 'utf8'),
  compressedContent: deflateRawSync(fileContent),
  originalSize: fileContent.length,
  checksum: crc32(fileContent),
})

const writeSharedFields = (header, offset, compressedEntry) => {
  header.writeUInt16LE(UTF8_FILE_NAMES_FLAG, offset)
  header.writeUInt16LE(DEFLATE_METHOD, offset + 2)
  header.writeUInt16LE(0, offset + 4)
  header.writeUInt16LE(REPRODUCIBLE_DOS_DATE, offset + 6)
  header.writeUInt32LE(compressedEntry.checksum, offset + 8)
  header.writeUInt32LE(compressedEntry.compressedContent.length, offset + 12)
  header.writeUInt32LE(compressedEntry.originalSize, offset + 16)
  header.writeUInt16LE(compressedEntry.nameBuffer.length, offset + 20)
}

const buildLocalHeader = (compressedEntry) => {
  const localHeader = Buffer.alloc(30)
  localHeader.writeUInt32LE(LOCAL_FILE_SIGNATURE, 0)
  localHeader.writeUInt16LE(ZIP_VERSION, 4)
  writeSharedFields(localHeader, 6, compressedEntry)
  return Buffer.concat([localHeader, compressedEntry.nameBuffer])
}

const buildCentralDirectoryHeader = (compressedEntry, localHeaderOffset) => {
  const centralHeader = Buffer.alloc(46)
  centralHeader.writeUInt32LE(CENTRAL_DIRECTORY_SIGNATURE, 0)
  centralHeader.writeUInt16LE(ZIP_VERSION, 4)
  centralHeader.writeUInt16LE(ZIP_VERSION, 6)
  writeSharedFields(centralHeader, 8, compressedEntry)
  centralHeader.writeUInt32LE(localHeaderOffset, 42)
  return Buffer.concat([centralHeader, compressedEntry.nameBuffer])
}

const buildEndOfCentralDirectory = (entryCount, centralDirectorySize, centralDirectoryOffset) => {
  const endRecord = Buffer.alloc(22)
  endRecord.writeUInt32LE(END_OF_CENTRAL_DIRECTORY_SIGNATURE, 0)
  endRecord.writeUInt16LE(entryCount, 8)
  endRecord.writeUInt16LE(entryCount, 10)
  endRecord.writeUInt32LE(centralDirectorySize, 12)
  endRecord.writeUInt32LE(centralDirectoryOffset, 16)
  return endRecord
}

export const buildZipArchive = (archiveEntries) => {
  const localParts = []
  const centralParts = []
  let writtenBytes = 0

  for (const compressedEntry of archiveEntries.map(compressEntry)) {
    const localPart = Buffer.concat([buildLocalHeader(compressedEntry), compressedEntry.compressedContent])
    centralParts.push(buildCentralDirectoryHeader(compressedEntry, writtenBytes))
    localParts.push(localPart)
    writtenBytes += localPart.length
  }

  const centralDirectory = Buffer.concat(centralParts)
  const endRecord = buildEndOfCentralDirectory(archiveEntries.length, centralDirectory.length, writtenBytes)
  return Buffer.concat([...localParts, centralDirectory, endRecord])
}

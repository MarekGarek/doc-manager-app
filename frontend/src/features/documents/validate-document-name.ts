// Keep this in sync with the backend rule in
// backend/app/Rules/ValidFilenameRule.php — the document name is used as the
// actual downloaded file name, so it must be a valid file name.

const FORBIDDEN_CHARACTERS_PATTERN = /[<>:"/\\|?*\x00-\x1F]/

const RESERVED_NAMES = new Set([
  'CON', 'PRN', 'AUX', 'NUL',
  'COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8', 'COM9',
  'LPT1', 'LPT2', 'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9',
])

function getDocumentNameError(name: string): string | null {
  if (name.trim() === '') {
    return 'Name cannot be empty.'
  }

  if (FORBIDDEN_CHARACTERS_PATTERN.test(name)) {
    return 'Name cannot contain any of the following characters: < > : " / \\ | ? *'
  }

  if (/[ .]$/.test(name)) {
    return 'Name cannot end with a space or a dot.'
  }

  if (RESERVED_NAMES.has(name.toUpperCase())) {
    return 'This name is reserved by the system and cannot be used.'
  }

  return null
}

export { getDocumentNameError }

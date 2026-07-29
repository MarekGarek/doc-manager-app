/** Normalize to #rrggbb for `<input type="color">` when possible. */
function normalizeHexForColorInput(value: string): string {
  const trimmed = value.trim()
  const match3 = /^#([0-9a-fA-F]{3})$/.exec(trimmed)
  if (match3) {
    const [r, g, b] = match3[1]
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  const match6 = /^#([0-9a-fA-F]{6})$/.exec(trimmed)
  if (match6) {
    return `#${match6[1].toLowerCase()}`
  }
  return '#000000'
}

export { normalizeHexForColorInput }

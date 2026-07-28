export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB'] as const
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  )
  const value = bytes / 1024 ** exponent
  const formatted =
    exponent === 0 ? String(value) : value.toFixed(value >= 10 ? 0 : 1)
  return `${formatted} ${units[exponent]}`
}

export const formatDate = (
  value: Date | string | undefined | null,
  { dateOnly = false }: { dateOnly?: boolean } = {},
): string => {
  if (!value) return '-'

  try {
    const date = typeof value === 'string' ? new Date(value) : value
    if (isNaN(date.getTime())) return '-'

    const day = String(date.getDate()).padStart(2, '0')
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ]
    const month = monthNames[date.getMonth()]
    const year = date.getFullYear()

    let result = `${day} ${month} ${year}`

    if (!dateOnly) {
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      result += `, ${hours}:${minutes}`
    }

    return result
  } catch {
    return '-'
  }
}

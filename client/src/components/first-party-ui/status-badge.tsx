import { Badge } from '../ui/badge'

export function StatusBadge({
  isInactive,
  textSize = 'text-xs',
}: {
  isInactive: boolean
  textSize?: string
}) {
  return (
    <Badge
      className={`flex items-center justify-center w-fit min-w-16 border ${textSize}`}
      style={{
        backgroundColor: isInactive ? '#fee2e2' : '#dcfce7',
        borderColor: isInactive ? '#fecaca' : '#86efac',
        color: isInactive ? '#991b1b' : '#166534',
      }}
    >
      <span className="truncate text-center">
        {isInactive ? 'Tidak Aktif' : 'Aktif'}
      </span>
    </Badge>
  )
}

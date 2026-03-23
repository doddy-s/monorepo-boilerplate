import { darkenColor, softenColor, stringToColor } from 'src/utils/color.util'
import { Badge } from '../ui/badge'
import { cn } from 'src/lib/utils'

export const AutoColorBadge = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => {
  const backgroundColor = stringToColor(String(children))
  const color = darkenColor(backgroundColor, 50)
  const borderColor = softenColor(backgroundColor)

  return (
    <Badge
      className={cn(
        'flex items-center justify-center w-fit min-w-16 border',
        className,
      )}
      style={{
        backgroundColor,
        color,
        borderColor,
      }}
    >
      <span className="truncate text-center">{children}</span>
    </Badge>
  )
}

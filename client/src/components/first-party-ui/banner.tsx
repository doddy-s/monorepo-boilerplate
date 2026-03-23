import { ReactNode } from 'react'
import { InfoIcon, AlertTriangleIcon, XCircleIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type BannerVariant = 'information' | 'warning' | 'danger'

const VARIANT_STYLES: Record<
  BannerVariant,
  {
    bg: string
    border: string
    iconColor: string
    titleColor: string
    descColor: string
    defaultIcon: ReactNode
  }
> = {
  information: {
    bg: 'bg-blue-100',
    border: 'border-blue-200',
    iconColor: 'text-blue-600',
    titleColor: 'text-blue-700',
    descColor: 'text-blue-600/80',
    defaultIcon: <InfoIcon className="w-5 h-5" />,
  },
  warning: {
    bg: 'bg-yellow-100',
    border: 'border-yellow-200',
    iconColor: 'text-yellow-600',
    titleColor: 'text-yellow-700',
    descColor: 'text-yellow-600/80',
    defaultIcon: <AlertTriangleIcon className="w-5 h-5" />,
  },
  danger: {
    bg: 'bg-destructive/10',
    border: 'border-destructive/20',
    iconColor: 'text-destructive',
    titleColor: 'text-destructive',
    descColor: 'text-destructive/80',
    defaultIcon: <XCircleIcon className="w-5 h-5" />,
  },
}

interface BannerProps {
  variant?: BannerVariant
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  className?: string
}

export function Banner({
  variant = 'information',
  icon,
  title,
  description,
  className,
}: BannerProps) {
  const styles = VARIANT_STYLES[variant]

  return (
    <div
      className={cn(
        'rounded-lg px-4 py-3 flex items-center gap-3 border',
        styles.bg,
        styles.border,
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <span className={cn('shrink-0', styles.iconColor)}>
        {icon ?? styles.defaultIcon}
      </span>
      <div>
        <div className={cn('font-medium', styles.titleColor)}>{title}</div>
        {description && (
          <div className={cn(styles.descColor)}>{description}</div>
        )}
      </div>
    </div>
  )
}

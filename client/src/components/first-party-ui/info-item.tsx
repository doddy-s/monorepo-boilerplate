export function InfoItem({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-muted-foreground tracking-wide mb-1">
          {label}
        </p>
        <span className="text-md font-medium text-foreground truncate">
          {value}
        </span>
      </div>
    </div>
  )
}

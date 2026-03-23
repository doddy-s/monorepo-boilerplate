import { cn } from '@/lib/utils'
import { BaseFormInputProps } from './input.type'
import { Label } from '../ui/label'
import { MultiSelect } from '../third-party-ui/multi-select'
import { Spinner } from '../ui/spinner'

type MultiSelectOption = {
  label: string
  value: string
  icon?: React.ComponentType<{ className?: string }>
  disabled?: boolean
}

export function MultiSelectInput(
  props: BaseFormInputProps & {
    options: MultiSelectOption[]
    value?: string[]
    onChange?: (value: string[]) => void
    isLoading?: boolean
  },
) {
  const {
    label,
    name,
    required,
    disabled,
    error,
    className,
    inputClassName,
    hideLabel,
    value,
    onChange,
    placeholder,
    options,
    isLoading,
  } = props

  return (
    <div className={cn('space-y-2', className)}>
      {!hideLabel && label && (
        <Label
          htmlFor={name}
          className={cn(
            'text-sm font-medium leading-none flex items-center gap-2',
            disabled && 'opacity-50',
          )}
        >
          {label}
          {isLoading && <Spinner className="size-3.5 text-muted-foreground" />}
        </Label>
      )}
      <MultiSelect
        options={options}
        onValueChange={(val) => onChange?.(val)}
        defaultValue={value}
        placeholder={
          isLoading ? 'Memuat...' : (placeholder ?? 'Select options')
        }
        disabled={disabled || isLoading}
        className={cn('bg-card', inputClassName, error && 'border-destructive')}
        aria-invalid={!!error}
        aria-required={required}
        popoverClassName="z-1500"
      />
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

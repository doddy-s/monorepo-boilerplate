import { cn } from '@/lib/utils'
import { BaseFormInputProps } from './input.type'
import { Label } from '../ui/label'

export type RadioOption = {
  label: string
  value: string
  disabled?: boolean
}

export function RadioInput(
  props: Omit<BaseFormInputProps, 'placeholder'> & {
    options: RadioOption[]
    value?: string
    onChange?: (value: string) => void
    direction?: 'vertical' | 'horizontal'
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
    options,
    direction = 'vertical',
  } = props

  return (
    <div className={cn('space-y-2', className)}>
      {!hideLabel && label && (
        <Label
          className={cn(
            'text-sm font-medium leading-none',
            disabled && 'opacity-50',
          )}
        >
          {label}
        </Label>
      )}
      <div
        className={cn(
          'flex',
          direction === 'vertical' ? 'flex-col gap-2' : 'flex-row gap-6',
        )}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex items-center gap-2 cursor-pointer',
              (disabled || option.disabled) && 'opacity-50 cursor-not-allowed',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() =>
                !disabled && !option.disabled && onChange?.(option.value)
              }
              disabled={disabled || option.disabled}
              required={required}
              className={cn(
                'peer shrink-0 h-4 w-4 rounded-full border border-input text-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                inputClassName,
                error && 'border-destructive',
              )}
              aria-invalid={!!error}
            />
            <span className="text-sm">{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

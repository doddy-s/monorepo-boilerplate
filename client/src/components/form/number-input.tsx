import { cn } from '@/lib/utils'
import { BaseFormInputProps } from './input.type'
import { Input } from '../ui/input'
import { Label } from '../ui/label'

export function NumberInput(
  props: BaseFormInputProps & {
    value?: number | string
    onChange?: (value: number | undefined) => void
    min?: number
    max?: number
    step?: number
  },
) {
  const {
    label,
    name,
    required,
    disabled,
    error,
    className,
    hideLabel,
    value,
    onChange,
    placeholder,
    min,
    max,
    step,
  } = props

  return (
    <div className={cn('space-y-2', className)}>
      {!hideLabel && label && (
        <Label
          htmlFor={name}
          className={cn(
            'text-sm font-medium leading-none',
            disabled && 'opacity-50',
          )}
        >
          {label}
        </Label>
      )}
      <Input
        type="number"
        id={name}
        name={name}
        value={value ?? ''}
        onChange={(e) => {
          const raw = e.target.value
          onChange?.(raw === '' ? undefined : Number(raw))
        }}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        className={cn(
          'bg-card',
          props.inputClassName,
          error && 'border-destructive',
        )}
        aria-invalid={!!error}
      />
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

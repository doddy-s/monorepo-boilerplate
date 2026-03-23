import { cn } from '@/lib/utils'
import { BaseFormInputProps } from './input.type'
import { Input } from '../ui/input'
import { Label } from '../ui/label'

export function TextInput(
  props: BaseFormInputProps & {
    value?: string
    onChange?: (
      e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
    ) => void
    type?: 'text' | 'password'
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
    type = 'text',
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
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={(e) => onChange?.(e)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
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

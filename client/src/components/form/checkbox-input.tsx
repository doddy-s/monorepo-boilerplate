import { cn } from '@/lib/utils'
import { BaseFormInputProps } from './input.type'
import { Checkbox } from '../ui/checkbox'
import { Label } from '../ui/label'

export function CheckboxInput(
  props: Omit<BaseFormInputProps, 'placeholder'> & {
    value?: boolean
    onChange?: (checked: boolean) => void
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
  } = props

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center gap-2">
        <Checkbox
          id={name}
          name={name}
          checked={value}
          onCheckedChange={onChange}
          required={required}
          disabled={disabled}
          className={cn(inputClassName, error && 'border-destructive')}
          aria-invalid={!!error}
        />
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
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

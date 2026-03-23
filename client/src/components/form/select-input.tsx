import { cn } from '@/lib/utils'
import { BaseFormInputProps } from './input.type'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { Label } from '../ui/label'

export type SelectOption = {
  label: string
  value: string
}

export function SelectInput(
  props: BaseFormInputProps & {
    options: SelectOption[]
    value?: string
    onChange?: (value: string) => void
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
      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        required={required}
      >
        <SelectTrigger
          id={name}
          className={cn(
            'w-full bg-card',
            inputClassName,
            error && 'border-destructive',
          )}
          aria-invalid={!!error}
        >
          <SelectValue placeholder={placeholder ?? 'Select an option'} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

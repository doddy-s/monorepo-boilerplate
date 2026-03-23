import { useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { BaseFormInputProps } from './input.type'
import { Label } from '../ui/label'
import { Button } from '../ui/button'
import { Calendar } from '../ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'

export function DateInput(
  props: BaseFormInputProps & {
    value?: Date
    onChange?: (date: Date | undefined) => void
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
  } = props

  const [open, setOpen] = useState(false)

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
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={name}
            variant="outline"
            disabled={disabled}
            aria-invalid={!!error}
            className={cn(
              'w-full justify-start text-left font-normal bg-card',
              !value && 'text-muted-foreground',
              error && 'border-destructive',
              inputClassName,
            )}
          >
            <CalendarIcon className="mr-2 size-4" />
            {value ? format(value, 'PPP') : (placeholder ?? 'Pick a date')}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={(date: Date | undefined) => {
              onChange?.(date)
              setOpen(false)
            }}
            disabled={disabled}
            required={required}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

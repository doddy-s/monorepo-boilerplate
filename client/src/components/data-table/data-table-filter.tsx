import {
  FilterIcon,
  CalendarIcon,
  XIcon,
  ChevronsUpDownIcon,
} from 'lucide-react'
import React from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Separator } from '../ui/separator'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import type {
  DataTableQueryType,
  FilterOptionType,
  FilterQueryType,
} from '@mono/shared/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns a human-friendly display label for a filter option. */
const getDisplayLabel = (option: FilterOptionType): string => {
  if (option.label) return option.label
  const name = option.name.replace(/^_+/, '')
  const lastPart = name.split('.').pop() ?? name
  return lastPart
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim()
}

/** Formats an ISO date string for display. */
const formatDateDisplay = (value: string): string => {
  if (!value) return 'Pilih tanggal...'
  try {
    return new Date(value).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return 'Pilih tanggal...'
  }
}

// ---------------------------------------------------------------------------
// Sub-components for each filter type
// ---------------------------------------------------------------------------

interface FilterInputProps {
  option: FilterOptionType
  value: string
  onChange: (value: string) => void
}

/** select — shadcn Select dropdown */
function SelectFilter({ option, value, onChange }: FilterInputProps) {
  const CLEAR = '__clear__'
  return (
    <Select
      value={value || CLEAR}
      onValueChange={(v) => onChange(v === CLEAR ? '' : v)}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Semua" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={CLEAR}>Semua</SelectItem>
        {option.items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** multi-select — Popover + Command with checkboxes */
function MultiSelectFilter({ option, value, onChange }: FilterInputProps) {
  const [open, setOpen] = React.useState(false)
  const selected = React.useMemo(
    () => (value ? value.split(',').filter(Boolean) : []),
    [value],
  )

  const toggle = (val: string) => {
    const next = selected.includes(val)
      ? selected.filter((v) => v !== val)
      : [...selected, val]
    onChange(next.join(','))
  }

  const getLabel = (val: string) =>
    option.items.find((i) => i.value === val)?.label ?? val

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className="w-full justify-between h-9 font-normal"
        >
          <span className="truncate text-sm">
            {selected.length === 0
              ? 'Semua'
              : selected.length === 1
                ? getLabel(selected[0])
                : `${selected.length} dipilih`}
          </span>
          <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0" align="start">
        <Command>
          <CommandInput placeholder="Cari..." />
          <CommandList>
            <CommandEmpty>Tidak ada hasil.</CommandEmpty>
            <CommandGroup>
              {selected.length > 0 && (
                <CommandItem
                  onSelect={() => onChange('')}
                  className="text-muted-foreground text-xs"
                >
                  <XIcon className="mr-2 h-3.5 w-3.5" />
                  Reset pilihan
                </CommandItem>
              )}
              {option.items.map((item) => (
                <CommandItem
                  key={item.value}
                  value={item.label}
                  onSelect={() => toggle(item.value)}
                >
                  <Checkbox
                    checked={selected.includes(item.value)}
                    className="mr-2 pointer-events-none"
                  />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

/** date — Popover + Calendar (single day picker) */
function DateFilter({
  value,
  onChange,
}: Pick<FilterInputProps, 'value' | 'onChange'>) {
  const [open, setOpen] = React.useState(false)
  const selectedDate = React.useMemo(
    () => (value ? new Date(value) : undefined),
    [value],
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start h-9 font-normal text-sm"
        >
          <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
          {formatDateDisplay(value)}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(d) => {
            onChange(d ? d.toISOString() : '')
            setOpen(false)
          }}
        />
        {value && (
          <div className="p-2 border-t">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              <XIcon className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

/** radio — RadioGroup list */
function RadioFilter({ option, value, onChange }: FilterInputProps) {
  return (
    <RadioGroup value={value} onValueChange={onChange} className="gap-2">
      <div className="flex items-center gap-2">
        <RadioGroupItem
          value=""
          id={`radio-${option.name}-all`}
          onClick={() => onChange('')}
        />
        <label
          htmlFor={`radio-${option.name}-all`}
          className="text-sm cursor-pointer"
        >
          Semua
        </label>
      </div>
      {option.items.map((item) => (
        <div key={item.value} className="flex items-center gap-2">
          <RadioGroupItem
            value={item.value}
            id={`radio-${option.name}-${item.value}`}
          />
          <label
            htmlFor={`radio-${option.name}-${item.value}`}
            className="text-sm cursor-pointer"
          >
            {item.label}
          </label>
        </div>
      ))}
    </RadioGroup>
  )
}

/** checkbox — vertical checkbox list (multi-value, comma-separated) */
function CheckboxFilter({ option, value, onChange }: FilterInputProps) {
  const selected = value ? value.split(',').filter(Boolean) : []

  const toggle = (val: string) => {
    const next = selected.includes(val)
      ? selected.filter((v) => v !== val)
      : [...selected, val]
    onChange(next.join(','))
  }

  return (
    <div className="space-y-2">
      {option.items.map((item) => (
        <div key={item.value} className="flex items-center gap-2">
          <Checkbox
            id={`chk-${option.name}-${item.value}`}
            checked={selected.includes(item.value)}
            onCheckedChange={() => toggle(item.value)}
          />
          <label
            htmlFor={`chk-${option.name}-${item.value}`}
            className="text-sm cursor-pointer"
          >
            {item.label}
          </label>
        </div>
      ))}
    </div>
  )
}

/** text — plain text Input */
function TextFilter({
  value,
  onChange,
}: Pick<FilterInputProps, 'value' | 'onChange'>) {
  return (
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Masukkan teks..."
    />
  )
}

/** number — numeric Input */
function NumberFilter({
  value,
  onChange,
}: Pick<FilterInputProps, 'value' | 'onChange'>) {
  return (
    <Input
      type="number"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Masukkan angka..."
    />
  )
}

// ---------------------------------------------------------------------------
// Router — picks the right sub-component based on option.type
// ---------------------------------------------------------------------------

function FilterInput({ option, value, onChange }: FilterInputProps) {
  switch (option.type) {
    case 'multi-select':
      return (
        <MultiSelectFilter option={option} value={value} onChange={onChange} />
      )
    case 'date':
      return <DateFilter value={value} onChange={onChange} />
    case 'radio':
      return <RadioFilter option={option} value={value} onChange={onChange} />
    case 'checkbox':
      return (
        <CheckboxFilter option={option} value={value} onChange={onChange} />
      )
    case 'text':
      return <TextFilter value={value} onChange={onChange} />
    case 'number':
      return <NumberFilter value={value} onChange={onChange} />
    case 'select':
    default:
      return <SelectFilter option={option} value={value} onChange={onChange} />
  }
}

// ---------------------------------------------------------------------------
// Main DataTableFilter component
// ---------------------------------------------------------------------------

export interface DataTableFilterProps {
  filterOptions?: FilterOptionType[]
  dataTableQueryState: DataTableQueryType
  setDataTableQueryState: React.Dispatch<
    React.SetStateAction<DataTableQueryType>
  >
}

export function DataTableFilter({
  filterOptions,
  dataTableQueryState,
  setDataTableQueryState,
}: DataTableFilterProps) {
  const [filterState, setFilterState] = React.useState<FilterQueryType[]>(
    dataTableQueryState.filterQueries ?? [],
  )

  // Sync local state when external query changes (e.g. URL navigation)
  React.useEffect(() => {
    setFilterState(dataTableQueryState.filterQueries ?? [])
  }, [dataTableQueryState.filterQueries])

  const activeFilters = dataTableQueryState.filterQueries ?? []

  const handleFilterChange = (option: FilterOptionType, value: string) => {
    setFilterState((prev) => {
      if (!value) return prev.filter((f) => f.field !== option.name)
      const next: FilterQueryType = {
        field: option.name,
        operator: option.operator,
        value,
      }
      const exists = prev.some((f) => f.field === option.name)
      return exists
        ? prev.map((f) => (f.field === option.name ? next : f))
        : [...prev, next]
    })
  }

  const handleClearAll = () => {
    setFilterState([])
    setDataTableQueryState((prev) => ({ ...prev, filterQueries: [], page: 1 }))
  }

  const handleApply = () => {
    setDataTableQueryState((prev) => ({
      ...prev,
      filterQueries: filterState,
      page: 1,
    }))
  }

  if (!filterOptions || filterOptions.length === 0) return null

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="default">
          <FilterIcon className="h-4 w-4 mr-2" />
          Filter
          {activeFilters.length > 0 && (
            <span className="ml-1 rounded-full bg-primary text-primary-foreground text-xs w-5 h-5 flex items-center justify-center">
              {activeFilters.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-4">
          <h3 className="font-semibold text-sm">Filter</h3>

          <div className="space-y-4">
            {filterOptions.map((option) => {
              const currentValue =
                filterState.find((f) => f.field === option.name)?.value ?? ''

              return (
                <div key={option.name} className="space-y-2">
                  <Separator />
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-muted-foreground">
                      {getDisplayLabel(option)}
                    </label>
                    {currentValue && (
                      <button
                        type="button"
                        onClick={() => handleFilterChange(option, '')}
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <XIcon className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <FilterInput
                    option={option}
                    value={currentValue}
                    onChange={(v) => handleFilterChange(option, v)}
                  />
                </div>
              )
            })}
          </div>

          <Separator />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={handleClearAll}>
              Reset
            </Button>
            <Button size="sm" onClick={handleApply}>
              Terapkan
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default DataTableFilter

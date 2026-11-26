import { Combobox } from '@base-ui/react/combobox'
import { Check, ChevronDown } from 'lucide-react'

type Option = { value: string; label: string }

export function SearchableSelect({ label, options, value, onChange }: {
  label: string
  options: Option[]
  value: string
  onChange: (value: string) => void
}) {
  const selected = options.find((option) => option.value === value) ?? null

  return <Combobox.Root items={options} value={selected} onValueChange={(option) => onChange(option?.value ?? '')}>
    <Combobox.Trigger type="button" aria-label={selected ? `${label}, ${selected.label}` : label}
      className="searchable-select-trigger">
      <span className="truncate">{selected?.label}</span>
      <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Combobox.Trigger>
    <Combobox.Portal>
      <Combobox.Positioner sideOffset={6} align="end" className="z-50">
        <Combobox.Popup className="searchable-select-popup">
          <Combobox.Input aria-label={`Search options for ${label.toLowerCase()}`} placeholder="Search options…"
            className="w-full rounded-md border border-input bg-transparent px-2 py-1.5 outline-none focus-visible:ring-1 focus-visible:ring-ring" />
          <Combobox.Empty className="px-2 py-2 text-muted-foreground empty:hidden">No options found</Combobox.Empty>
          <Combobox.List className="searchable-select-list">
            {(option: Option) => <Combobox.Item key={option.value} value={option}
              className="flex cursor-default items-center justify-between gap-2 rounded px-2 py-1.5 data-highlighted:bg-accent data-highlighted:text-accent-foreground">
              {option.label}
              <Combobox.ItemIndicator><Check className="size-4" aria-hidden="true" /></Combobox.ItemIndicator>
            </Combobox.Item>}
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  </Combobox.Root>
}

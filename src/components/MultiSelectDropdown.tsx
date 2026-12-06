import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './multi-select-dropdown.css'

export type MultiSelectOption = { value: string; label: string }

type MultiSelectDropdownProps = {
  id?: string
  options: MultiSelectOption[]
  selected: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}

export function MultiSelectDropdown({
  id,
  options,
  selected,
  onChange,
  placeholder = '— none —',
}: MultiSelectDropdownProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpen(false)
    }

    function handleClose() {
      setOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('scroll', handleClose, true)
    window.addEventListener('resize', handleClose)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('scroll', handleClose, true)
      window.removeEventListener('resize', handleClose)
    }
  }, [open])

  function toggleOpen() {
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect()
      setPosition({ top: rect.bottom + 4, left: rect.left, width: rect.width })
    }
    setOpen((v) => !v)
  }

  function toggleValue(value: string) {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  const summary =
    selected.length === 0
      ? placeholder
      : options
          .filter((o) => selected.includes(o.value))
          .map((o) => o.label)
          .join(', ')

  return (
    <>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        className="multi-select-trigger"
        onClick={toggleOpen}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {summary}
      </button>
      {open &&
        position &&
        createPortal(
          <div
            ref={panelRef}
            className="multi-select-panel"
            style={{ top: position.top, left: position.left, width: position.width }}
          >
            {options.length === 0 && <div className="multi-select-empty">No options</div>}
            {options.map((option) => (
              <label key={option.value} className="multi-select-option">
                <input type="checkbox" checked={selected.includes(option.value)} onChange={() => toggleValue(option.value)} />
                {option.label}
              </label>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}

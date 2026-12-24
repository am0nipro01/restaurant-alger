import { useState } from 'react'
import { format, parseISO, isValid } from 'date-fns'
import { fr, enGB, ar } from 'date-fns/locale'
import { Calendar as CalendarIcon, ChevronDown } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Calendar } from './calendar'
import { cn } from '../../lib/utils'

const LOCALE_MAP = { fr, en: enGB, ar }

function toDateObj(ymd) {
  if (!ymd) return undefined
  const parsed = parseISO(ymd)
  return isValid(parsed) ? parsed : undefined
}

export function DatePicker({
  value,
  onChange,
  minDate,
  placeholder = 'Choisir une date',
  lang = 'fr',
  bare = false,
  className = '',
  align = 'start',
}) {
  const [open, setOpen] = useState(false)
  const locale = LOCALE_MAP[(lang || 'fr').slice(0, 2)] || fr
  const selected = toDateObj(value)
  const min = toDateObj(minDate)

  const handleSelect = (day) => {
    if (!day) return
    onChange(format(day, 'yyyy-MM-dd'))
    setOpen(false)
  }

  const displayValue = selected
    ? format(selected, bare ? 'd MMM yyyy' : 'EEEE d MMMM yyyy', { locale })
    : placeholder

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            bare
              ? 'flex w-full items-center justify-between gap-2 bg-transparent p-0 text-start text-[14px] font-normal text-[#2b2a28] focus:outline-none cursor-pointer'
              : 'flex h-12 w-full items-center justify-between gap-2 rounded-[14px] border border-[#e2e1dd] bg-white px-4 py-2 text-start text-[14px] text-[#2b2a28] transition-all duration-200 hover:border-[#c9c7c1] focus:border-[#b8b5ae] focus:outline-none cursor-pointer',
            !bare && open && 'rounded-b-none border-b-transparent',
            !selected && 'text-[#6e6a65]',
            className
          )}
        >
          <span className="flex items-center gap-2.5 truncate capitalize">
            {!bare && <CalendarIcon className="h-4 w-4 shrink-0 text-[#6e6a65]" strokeWidth={1.6} />}
            <span className="truncate">{displayValue}</span>
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-[#141413]/75 transition-transform duration-200',
              open && 'rotate-180'
            )}
            strokeWidth={1.8}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-auto p-3.5">
        <Calendar
          mode="single"
          dir={(lang || 'fr').startsWith('ar') ? 'rtl' : 'ltr'}
          selected={selected}
          onSelect={handleSelect}
          locale={locale}
          weekStartsOn={1}
          disabled={min ? { before: min } : undefined}
          defaultMonth={selected || min || new Date()}
        />
      </PopoverContent>
    </Popover>
  )
}

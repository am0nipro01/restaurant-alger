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
              ? 'flex w-full items-center justify-between gap-2 bg-transparent p-0 text-start text-[13px] font-semibold text-[#141413] focus:outline-none cursor-pointer'
              : 'flex h-12 w-full items-center justify-between gap-2 rounded-2xl border border-[#141413]/12 bg-[#faf9f7] px-4 py-2 text-start text-sm transition-all duration-200 hover:border-[#141413]/25 focus:border-[#141413]/45 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#141413]/5 cursor-pointer',
            !selected && 'text-[#6e6a65] font-normal',
            className
          )}
        >
          <span className="flex items-center gap-2.5 truncate capitalize">
            {!bare && <CalendarIcon className="h-4 w-4 shrink-0 text-[#845325]" />}
            <span className="truncate">{displayValue}</span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-[#6e6a65]" />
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

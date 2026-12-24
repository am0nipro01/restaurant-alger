import { DayPicker } from 'react-day-picker'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  dir,
  ...props
}) {
  const isRTL =
    dir === 'rtl' ||
    (typeof document !== 'undefined' && document.documentElement.dir === 'rtl')

  return (
    <DayPicker
      dir={isRTL ? 'rtl' : 'ltr'}
      showOutsideDays={showOutsideDays}
      className={cn('p-1 select-none font-modern', className)}
      classNames={{
        months: 'relative w-full flex flex-col sm:flex-row gap-4',
        month: 'w-full space-y-3',
        month_caption: 'flex h-9 items-center justify-center px-9',
        caption_label: 'font-editorial text-xl font-medium capitalize text-[#141413] leading-none whitespace-nowrap',
        nav: 'absolute inset-x-0 top-0 h-9 flex items-center justify-between pointer-events-none z-10',
        button_previous:
          'pointer-events-auto h-9 w-9 rounded-full border-0 bg-transparent flex items-center justify-center text-[#141413]/75 hover:text-[#141413] hover:bg-[#ecece9] transition-colors cursor-pointer focus:outline-none',
        button_next:
          'pointer-events-auto h-9 w-9 rounded-full border-0 bg-transparent flex items-center justify-center text-[#141413]/75 hover:text-[#141413] hover:bg-[#ecece9] transition-colors cursor-pointer focus:outline-none',
        month_grid: 'w-full border-collapse',
        weekdays: 'grid grid-cols-7 mb-1',
        weekday:
          'w-full h-8 flex items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-[#6e6a65]',
        weeks: 'space-y-1',
        week: 'grid grid-cols-7',
        day: 'p-0 flex items-center justify-center',
        day_button:
          'h-9 w-9 rounded-full text-[13px] font-medium text-[#141413] flex items-center justify-center hover:bg-[#ecece9] transition-colors cursor-pointer focus:outline-none',
        selected:
          '[&>button]:bg-[#141413] [&>button]:text-white [&>button]:hover:bg-[#2c2a27] [&>button]:shadow-sm',
        today:
          '[&>button]:bg-[#ecece9] [&>button]:font-semibold [&>button]:text-[#845325]',
        outside: '[&>button]:text-[#6e6a65]/35',
        disabled: '[&>button]:text-[#6e6a65]/25 [&>button]:cursor-not-allowed [&>button]:hover:bg-transparent',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          // En LTR : Previous (à gauche) = <, Next (à droite) = >
          // En RTL : Previous (à droite) = >, Next (à gauche) = <
          const pointLeft = isRTL ? orientation === 'right' : orientation === 'left'
          return pointLeft ? (
            <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
          ) : (
            <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
          )
        },
      }}
      {...props}
    />
  )
}

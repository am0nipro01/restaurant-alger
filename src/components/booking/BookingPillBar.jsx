import { useEffect, useRef, useState } from 'react'
import { format, parseISO, isValid } from 'date-fns'
import { fr, enGB, ar } from 'date-fns/locale'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronDown,
  Clock,
  Sparkles,
  Users,
} from 'lucide-react'
import { Calendar } from '../ui/calendar'
import { cn } from '../../lib/utils'
import { EASE_LUXURY } from '../motion/MotionPrimitives'

const LOCALE_MAP = { fr, en: enGB, ar }

function toDateObj(ymd) {
  if (!ymd) return undefined
  const parsed = parseISO(ymd)
  return isValid(parsed) ? parsed : undefined
}

/**
 * Barre pilule de réservation avec tiroirs blancs glissant directement sous la pilule.
 * Utilisée dans le Hero (avec bouton d'action circulaire) et dans /reservation (en ligne).
 */
export function BookingPillBar({
  experience,
  onExperienceChange,
  experienceOptions = [],
  showExperience = true,
  date,
  onDateChange,
  minDate,
  datePlaceholder = 'Date',
  heure,
  onHeureChange,
  timeSlots = [],
  timePlaceholder = 'Service',
  couverts,
  onCouvertsChange,
  guestSingular = 'personne',
  guestPlural = 'personnes',
  lang = 'fr',
  onSubmit,
  submitAriaLabel = 'Réserver',
  submitLabel = 'Réserver',
  className = '',
}) {
  const [openKey, setOpenKey] = useState(null) // null | 'experience' | 'date' | 'time' | 'guests'
  const rootRef = useRef(null)

  const locale = LOCALE_MAP[(lang || 'fr').slice(0, 2)] || fr
  const isRTL = (lang || 'fr').startsWith('ar')
  const selectedDate = toDateObj(date)
  const minDateObj = toDateObj(minDate)

  // Fermeture au clic extérieur ou Escape
  useEffect(() => {
    if (!openKey) return
    const handlePointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpenKey(null)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpenKey(null)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [openKey])

  const toggle = (key) => setOpenKey((prev) => (prev === key ? null : key))

  const currentExpLabel =
    experienceOptions.find((opt) => opt.value === experience)?.label ||
    experienceOptions[0]?.label ||
    ''

  const formattedDate = selectedDate
    ? format(selectedDate, 'd MMMM yyyy', { locale })
    : datePlaceholder

  const formattedGuests = `${couverts} ${couverts > 1 ? guestPlural : guestSingular}`

  const drawerMotion = {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
    transition: { duration: 0.2, ease: EASE_LUXURY },
  }

  const Wrapper = onSubmit ? 'form' : 'div'

  return (
    <Wrapper
      ref={rootRef}
      onSubmit={onSubmit}
      className={cn('relative w-full mx-auto text-[#2b2a28]', className)}
    >
      {/* ── VERSION DESKTOP (md+) : Pilule sur une ligne avec tiroirs glissant sous la pilule ── */}
      <div className="relative hidden md:block">
        {/* Capsule blanche au premier plan (z-20) qui recouvre élégamment le haut des tiroirs (z-10) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-full bg-white border border-[#e2e1dd] shadow-[0_12px_36px_rgba(20,18,16,0.14)]"
        />

        {/* Rangée des segments — sans z-index pour partager le stacking context (trigger z-30 > pilule z-20 > tiroir z-10) */}
        <div className="relative flex items-center h-[64px] px-1.5">

          {/* Segment 1 : Expérience */}
          {showExperience && (
            <>
              <div className="relative flex-[1.2] h-full flex items-center min-w-0">
                <button
                  type="button"
                  aria-expanded={openKey === 'experience'}
                  onClick={() => toggle('experience')}
                  className="relative z-30 w-full h-full flex items-center justify-between gap-2.5 px-6 text-start text-[14px] font-normal text-[#2b2a28] hover:text-[#141413] transition-colors cursor-pointer focus:outline-none"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Sparkles className="w-4 h-4 shrink-0 text-[#7c7974]" strokeWidth={1.6} />
                    <span className="truncate">{currentExpLabel}</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 shrink-0 text-[#141413]/75 transition-transform duration-200',
                      openKey === 'experience' && 'rotate-180'
                    )}
                    strokeWidth={1.8}
                  />
                </button>

                <AnimatePresence>
                  {openKey === 'experience' && (
                    <motion.div
                      {...drawerMotion}
                      role="listbox"
                      className="absolute top-1/2 -start-1.5 z-10 min-w-[calc(100%+6px)] w-[240px] rounded-b-[14px] border border-[#e2e1dd] bg-white pt-10 pb-2 shadow-[0_16px_34px_rgba(20,18,16,0.11)]"
                    >
                      {experienceOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={experience === opt.value}
                          onClick={() => {
                            onExperienceChange?.(opt.value)
                            setOpenKey(null)
                          }}
                          className={cn(
                            'w-full px-6 py-2.5 text-start text-[14px] transition-colors cursor-pointer hover:bg-[#f6f5f2] hover:text-[#141413]',
                            experience === opt.value
                              ? 'font-medium text-[#141413]'
                              : 'text-[#4a4844]'
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="relative z-30 w-px h-6 bg-[#e2e1dd] shrink-0" />
            </>
          )}

          {/* Segment 2 : Date (Calendrier Shadcn — même largeur exacte que la case Date) */}
          <div
            className={cn(
              'relative h-full flex items-center min-w-0',
              showExperience
                ? 'flex-[1.35] lg:flex-none lg:w-[278px] lg:shrink-0'
                : 'flex-[1.25]'
            )}
          >
            <button
              type="button"
              aria-expanded={openKey === 'date'}
              onClick={() => toggle('date')}
              className="relative z-30 w-full h-full flex items-center justify-between gap-2.5 px-5 text-start text-[14px] font-normal text-[#2b2a28] hover:text-[#141413] transition-colors cursor-pointer focus:outline-none"
            >
              <span className={cn('flex items-center gap-2.5 truncate capitalize', !selectedDate && 'text-[#6e6a65]')}>
                <CalendarIcon className="w-4 h-4 shrink-0 text-[#7c7974]" strokeWidth={1.6} />
                <span className="truncate">{formattedDate}</span>
              </span>
              <ChevronDown
                className={cn(
                  'w-4 h-4 shrink-0 text-[#141413]/75 transition-transform duration-200',
                  openKey === 'date' && 'rotate-180'
                )}
                strokeWidth={1.8}
              />
            </button>

            <AnimatePresence>
              {openKey === 'date' && (
                <motion.div
                  {...drawerMotion}
                  className={cn(
                    'absolute top-1/2 z-10 w-full min-w-[278px] rounded-b-[16px] border border-[#e2e1dd] bg-white pt-10 pb-3.5 px-3 shadow-[0_16px_38px_rgba(20,18,16,0.13)]',
                    showExperience ? 'start-0' : '-start-1.5'
                  )}
                >
                  <Calendar
                    mode="single"
                    dir={isRTL ? 'rtl' : 'ltr'}
                    selected={selectedDate}
                    onSelect={(day) => {
                      if (!day) return
                      onDateChange(format(day, 'yyyy-MM-dd'))
                      setOpenKey(null)
                    }}
                    locale={locale}
                    weekStartsOn={1}
                    disabled={minDateObj ? { before: minDateObj } : undefined}
                    defaultMonth={selectedDate || minDateObj || new Date()}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative z-30 w-px h-6 bg-[#e2e1dd] shrink-0" />

          {/* Segment 3 : Service / Heure (Time) */}
          <div className="relative flex-[0.72] h-full flex items-center min-w-0">
            <button
              type="button"
              aria-expanded={openKey === 'time'}
              onClick={() => toggle('time')}
              className="relative z-30 w-full h-full flex items-center justify-between gap-2.5 px-5 text-start text-[14px] font-normal text-[#2b2a28] hover:text-[#141413] transition-colors cursor-pointer focus:outline-none"
            >
              <span className={cn('flex items-center gap-2.5 truncate tabular-nums', !heure && 'text-[#6e6a65]')}>
                <Clock className="w-4 h-4 shrink-0 text-[#7c7974]" strokeWidth={1.6} />
                <span className="truncate">{heure || timePlaceholder}</span>
              </span>
              <ChevronDown
                className={cn(
                  'w-4 h-4 shrink-0 text-[#141413]/75 transition-transform duration-200',
                  openKey === 'time' && 'rotate-180'
                )}
                strokeWidth={1.8}
              />
            </button>

            <AnimatePresence>
              {openKey === 'time' && (
                <motion.div
                  {...drawerMotion}
                  role="listbox"
                  className="absolute top-1/2 start-0 z-10 min-w-full w-[170px] max-h-[290px] overflow-y-auto rounded-b-[14px] border border-[#e2e1dd] bg-white pt-10 pb-2 shadow-[0_16px_34px_rgba(20,18,16,0.11)]"
                >
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      role="option"
                      aria-selected={heure === slot}
                      onClick={() => {
                        onHeureChange(slot)
                        setOpenKey(null)
                      }}
                      className={cn(
                        'w-full px-5 py-2.5 text-start text-[14px] tabular-nums transition-colors cursor-pointer hover:bg-[#f6f5f2] hover:text-[#141413]',
                        heure === slot ? 'font-medium text-[#141413]' : 'text-[#4a4844]'
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative z-30 w-px h-6 bg-[#e2e1dd] shrink-0" />

          {/* Segment 4 : Couverts */}
          <div className="relative flex-[0.95] h-full flex items-center min-w-0">
            <button
              type="button"
              aria-expanded={openKey === 'guests'}
              onClick={() => toggle('guests')}
              className="relative z-30 w-full h-full flex items-center justify-between gap-2.5 px-5 text-start text-[14px] font-normal text-[#2b2a28] hover:text-[#141413] transition-colors cursor-pointer focus:outline-none"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Users className="w-4 h-4 shrink-0 text-[#7c7974]" strokeWidth={1.6} />
                <span className="truncate">{formattedGuests}</span>
              </span>
              <ChevronDown
                className={cn(
                  'w-4 h-4 shrink-0 text-[#141413]/75 transition-transform duration-200',
                  openKey === 'guests' && 'rotate-180'
                )}
                strokeWidth={1.8}
              />
            </button>

            <AnimatePresence>
              {openKey === 'guests' && (
                <motion.div
                  {...drawerMotion}
                  role="listbox"
                  className={cn(
                    'absolute top-1/2 z-10 min-w-full w-[185px] max-h-[300px] overflow-y-auto rounded-b-[14px] border border-[#e2e1dd] bg-white pt-10 pb-2 shadow-[0_16px_34px_rgba(20,18,16,0.11)]',
                    onSubmit ? 'start-0' : '-end-1.5'
                  )}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="option"
                      aria-selected={couverts === n}
                      onClick={() => {
                        onCouvertsChange(n)
                        setOpenKey(null)
                      }}
                      className={cn(
                        'w-full px-5 py-2.5 text-start text-[14px] transition-colors cursor-pointer hover:bg-[#f6f5f2] hover:text-[#141413]',
                        couverts === n ? 'font-medium text-[#141413]' : 'text-[#4a4844]'
                      )}
                    >
                      {n} {n > 1 ? guestPlural : guestSingular}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bouton circulaire noir (mode Hero) */}
          {onSubmit && (
            <>
              <div className="relative z-30 w-px h-6 bg-[#e2e1dd] shrink-0" />
              <div className="relative z-30 ps-3 pe-1">
                <motion.button
                  type="submit"
                  aria-label={submitAriaLabel}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                  className="w-12 h-12 rounded-full bg-[#141413] text-white flex items-center justify-center hover:bg-[#2c2a27] transition-colors shadow-md cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.8} />
                </motion.button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── VERSION MOBILE (< md) : Empilée proprement avec les mêmes tiroirs blancs attachés ── */}
      <div className="md:hidden rounded-[24px] bg-white border border-[#e2e1dd] p-3 space-y-2 shadow-[0_12px_36px_rgba(20,18,16,0.14)]">
        {showExperience && (
          <div className="relative">
            <button
              type="button"
              onClick={() => toggle('experience')}
              className={cn(
                'w-full h-12 px-4 rounded-[14px] border border-[#e2e1dd] bg-white flex items-center justify-between text-[14px] text-[#2b2a28] cursor-pointer',
                openKey === 'experience' && 'rounded-b-none border-b-transparent'
              )}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Sparkles className="w-4 h-4 text-[#7c7974]" strokeWidth={1.6} />
                <span className="truncate">{currentExpLabel}</span>
              </span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', openKey === 'experience' && 'rotate-180')} />
            </button>
            {openKey === 'experience' && (
              <div className="rounded-b-[14px] border border-t-0 border-[#e2e1dd] bg-white py-1.5">
                {experienceOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => { onExperienceChange?.(opt.value); setOpenKey(null) }}
                    className={cn(
                      'w-full px-5 py-2.5 text-start text-[14px] hover:bg-[#f6f5f2] cursor-pointer',
                      experience === opt.value ? 'font-medium text-[#141413]' : 'text-[#4a4844]'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => toggle('date')}
            className={cn(
              'w-full h-12 px-4 rounded-[14px] border border-[#e2e1dd] bg-white flex items-center justify-between text-[14px] text-[#2b2a28] cursor-pointer',
              openKey === 'date' && 'rounded-b-none border-b-transparent'
            )}
          >
            <span className={cn('flex items-center gap-2.5 truncate capitalize', !selectedDate && 'text-[#6e6a65]')}>
              <CalendarIcon className="w-4 h-4 text-[#7c7974]" strokeWidth={1.6} />
              <span>{formattedDate}</span>
            </span>
            <ChevronDown className={cn('w-4 h-4 transition-transform', openKey === 'date' && 'rotate-180')} />
          </button>
          {openKey === 'date' && (
            <div className="rounded-b-[14px] border border-t-0 border-[#e2e1dd] bg-white p-3 flex justify-center">
              <Calendar
                mode="single"
                dir={isRTL ? 'rtl' : 'ltr'}
                selected={selectedDate}
                onSelect={(day) => { if (!day) return; onDateChange(format(day, 'yyyy-MM-dd')); setOpenKey(null) }}
                locale={locale}
                weekStartsOn={1}
                disabled={minDateObj ? { before: minDateObj } : undefined}
                defaultMonth={selectedDate || minDateObj || new Date()}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <button
              type="button"
              onClick={() => toggle('time')}
              className={cn(
                'w-full h-12 px-4 rounded-[14px] border border-[#e2e1dd] bg-white flex items-center justify-between text-[14px] text-[#2b2a28] cursor-pointer',
                openKey === 'time' && 'rounded-b-none border-b-transparent'
              )}
            >
              <span className={cn('flex items-center gap-2 truncate tabular-nums', !heure && 'text-[#6e6a65]')}>
                <Clock className="w-4 h-4 text-[#7c7974]" strokeWidth={1.6} />
                <span>{heure || timePlaceholder}</span>
              </span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', openKey === 'time' && 'rotate-180')} />
            </button>
            {openKey === 'time' && (
              <div className="rounded-b-[14px] border border-t-0 border-[#e2e1dd] bg-white py-1.5 max-h-56 overflow-y-auto">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => { onHeureChange(slot); setOpenKey(null) }}
                    className={cn(
                      'w-full px-4 py-2 text-start text-[14px] tabular-nums hover:bg-[#f6f5f2] cursor-pointer',
                      heure === slot ? 'font-medium text-[#141413]' : 'text-[#4a4844]'
                    )}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => toggle('guests')}
              className={cn(
                'w-full h-12 px-4 rounded-[14px] border border-[#e2e1dd] bg-white flex items-center justify-between text-[14px] text-[#2b2a28] cursor-pointer',
                openKey === 'guests' && 'rounded-b-none border-b-transparent'
              )}
            >
              <span className="flex items-center gap-2 truncate">
                <Users className="w-4 h-4 text-[#7c7974]" strokeWidth={1.6} />
                <span className="truncate">{formattedGuests}</span>
              </span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', openKey === 'guests' && 'rotate-180')} />
            </button>
            {openKey === 'guests' && (
              <div className="rounded-b-[14px] border border-t-0 border-[#e2e1dd] bg-white py-1.5 max-h-56 overflow-y-auto">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => { onCouvertsChange(n); setOpenKey(null) }}
                    className={cn(
                      'w-full px-4 py-2 text-start text-[14px] hover:bg-[#f6f5f2] cursor-pointer',
                      couverts === n ? 'font-medium text-[#141413]' : 'text-[#4a4844]'
                    )}
                  >
                    {n} {n > 1 ? guestPlural : guestSingular}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {onSubmit && (
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#141413] text-white flex items-center justify-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase hover:bg-[#2c2a27] transition-colors cursor-pointer"
          >
            <span>{submitLabel}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        )}
      </div>
    </Wrapper>
  )
}

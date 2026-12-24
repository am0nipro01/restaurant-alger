import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'motion/react'
import { LayoutGrid, Menu as MenuIcon, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../ui/button'
import { StarburstIcon, EASE_LUXURY } from '../motion/MotionPrimitives'

const LANGS = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'ع' },
]

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const { role, switchRole } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  const links = [
    { to: '/', label: t('nav.accueil') },
    { to: '/menu', label: t('nav.carte') },
    { to: '/notre-histoire', label: t('nav.histoire') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const handleOpenDashboard = () => {
    setOpen(false)
    if (role !== 'admin') {
      switchRole('admin')
    }
    navigate('/admin/reservations')
  }

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: EASE_LUXURY }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/92 backdrop-blur-xl border-b border-black/[0.06] shadow-[0_8px_30px_rgba(20,18,16,0.04)]'
          : 'bg-white/95 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <nav className="max-w-[1380px] mx-auto px-4 md:px-8 h-[76px] flex items-center justify-between gap-4">
        {/* Marque — étoile + logotype */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-[#141413] shrink-0"
        >
          <motion.span
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.45, ease: EASE_LUXURY }}
            className="inline-flex text-[#c3af9a]"
          >
            <StarburstIcon className="w-[18px] h-[18px]" />
          </motion.span>
          <span className="font-modern text-[12px] font-semibold tracking-[0.22em] uppercase">
            ALGIERS<span className="text-[#c3af9a] mx-0.5">.</span>GASTRONOMY
          </span>
        </Link>

        {/* Navigation centrale — desktop */}
        <div className="hidden lg:flex items-center gap-8">
          {links.map(({ to, label }) => {
            const active = isActive(to)
            return (
              <Link
                key={to}
                to={to}
                className={`relative py-2 text-[13px] transition-colors duration-200 ${
                  active
                    ? 'text-[#141413] font-medium'
                    : 'text-[#141413]/45 hover:text-[#141413]'
                }`}
              >
                {label}
                {active && (
                  <motion.span
                    layoutId="public-nav-indicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#141413] rounded-full"
                  />
                )}
              </Link>
            )
          })}
        </div>

        {/* Actions droite */}
        <div className="flex items-center gap-2.5 md:gap-4">
          {/* Langues — desktop */}
          <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-[#141413]/40 pr-2 border-r border-black/10">
            {LANGS.map((lang, idx) => {
              const selected = i18n.language.startsWith(lang.code)
              return (
                <span key={lang.code} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => i18n.changeLanguage(lang.code)}
                    className={`px-1 py-0.5 transition-colors cursor-pointer ${
                      selected
                        ? 'text-[#141413] font-semibold'
                        : 'hover:text-[#141413]/80'
                    }`}
                  >
                    {lang.label}
                  </button>
                  {idx < LANGS.length - 1 && (
                    <span className="text-black/15 text-[10px]">|</span>
                  )}
                </span>
              )
            })}
          </div>

          {/* Bouton Dashboard — accès direct compte Administrateur */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenDashboard}
            className="hidden lg:inline-flex gap-1.5 px-4 h-9 text-[10px] tracking-[0.14em]"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#6e6a65]" strokeWidth={1.8} />
            {t('nav.dashboard')}
          </Button>

          {/* CTA Réserver — pill noir signature */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
          >
            <Button asChild size="sm" className="px-6 h-9 text-[10px] tracking-[0.16em]">
              <Link to="/reservation">{t('nav.reserver')}</Link>
            </Button>
          </motion.div>

          {/* Burger mobile / tablette */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            className="lg:hidden w-9 h-9 rounded-full border border-black/10 flex items-center justify-center text-[#141413] hover:bg-[#faf9f7] transition-colors cursor-pointer"
          >
            {open ? <X className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Menu mobile animé */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: EASE_LUXURY }}
            className="lg:hidden overflow-hidden bg-white border-t border-black/[0.06] shadow-editorial"
          >
            <div className="px-6 py-7 flex flex-col gap-5">
              {links.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={`font-editorial text-2xl transition-colors ${
                    isActive(to) ? 'text-[#141413] font-medium' : 'text-[#141413]/55 hover:text-[#141413]'
                  }`}
                >
                  {label}
                </Link>
              ))}

              <div className="pt-4 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleOpenDashboard}
                  className="gap-2"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  {t('nav.dashboard')}
                </Button>

                <div className="flex items-center gap-2">
                  {LANGS.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        i18n.changeLanguage(lang.code)
                        setOpen(false)
                      }}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        i18n.language.startsWith(lang.code)
                          ? 'bg-[#141413] text-white'
                          : 'bg-[#ecece9] text-[#141413]/70'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

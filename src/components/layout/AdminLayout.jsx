import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { MotionConfig, motion } from 'motion/react'
import {
  ArrowLeftRight,
  CalendarDays,
  ExternalLink,
  FileText,
  LayoutGrid,
  Phone,
  ShieldAlert,
  UtensilsCrossed,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useReservationContext } from '../../context/ReservationContext'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { StarburstIcon, EASE_LUXURY } from '../motion/MotionPrimitives'

// Détecte un téléphone portable (pas une tablette).
function isMobilePhone() {
  const w = window.innerWidth
  if (w >= 768) return false
  return w * (window.devicePixelRatio || 1) < 1550
}

const ADMIN_ONLY_ROUTES = ['/admin/menu', '/admin/contenu', '/admin/contact']

const navLinks = [
  { href: '/admin/reservations',  label: 'Réserv.', icon: CalendarDays,    roles: ['admin', 'manager'] },
  { href: '/admin/plan-de-salle', label: 'Salle',   icon: LayoutGrid,      roles: ['admin', 'manager'] },
  { href: '/admin/menu',          label: 'Menu',    icon: UtensilsCrossed, roles: ['admin'] },
  { href: '/admin/contenu',       label: 'Contenu', icon: FileText,        roles: ['admin'] },
  { href: '/admin/contact',       label: 'Contact', icon: Phone,           roles: ['admin'] },
]

export default function AdminLayout({ children, fullHeight = false }) {
  const { role, switching, switchRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { enAttenteCount } = useReservationContext()
  const [mobileBlocked, setMobileBlocked] = useState(isMobilePhone)
  const [switchError, setSwitchError]     = useState(null)

  useEffect(() => {
    const check = () => setMobileBlocked(isMobilePhone())
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const isManager = role === 'manager'

  const handleToggleRole = async () => {
    const targetRole = isManager ? 'admin' : 'manager'
    setSwitchError(null)
    if (targetRole === 'manager' && ADMIN_ONLY_ROUTES.includes(location.pathname)) {
      navigate('/admin/reservations', { replace: true })
    }
    const res = await switchRole(targetRole)
    if (!res.success) {
      setSwitchError(res.message)
      setTimeout(() => setSwitchError(null), 4000)
    }
  }

  const visibleLinks = navLinks.filter((link) => link.roles.includes(role))

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir="ltr"
        className={
          fullHeight
            ? 'h-screen flex flex-col overflow-hidden bg-[#faf9f7] text-[#141413] font-modern'
            : 'min-h-screen flex flex-col bg-[#faf9f7] text-[#141413] font-modern'
        }
      >
        {/* ── Blocage téléphones (tablettes autorisées) ── */}
        {mobileBlocked && (
          <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-8 text-center bg-white/95 backdrop-blur-xl">
            <div className="max-w-sm rounded-[28px] bg-[#ecece9] p-10 space-y-5 shadow-editorial">
              <StarburstIcon className="w-6 h-6 text-[#845325] mx-auto" />
              <h2 className="font-editorial text-3xl text-[#141413]">
                Dashboard non disponible
              </h2>
              <p className="text-sm text-[#6e6a65] leading-relaxed">
                L'interface de gestion est optimisée pour tablette et ordinateur uniquement.
              </p>
              <Button asChild className="w-full mt-2">
                <Link to="/">Retour au site</Link>
              </Button>
            </div>
          </div>
        )}

        {/* ── Barre supérieure fixe (cohérente avec la Navbar publique) ── */}
        <header className="fixed top-0 left-0 right-0 h-16 z-50 bg-white/92 backdrop-blur-xl border-b border-black/[0.06]">
          <div className="max-w-[1440px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-4">
            {/* Marque + Badge Dashboard */}
            <div className="flex items-center gap-3">
              <Link to="/admin/reservations" className="flex items-center gap-2.5 text-[#141413]">
                <StarburstIcon className="w-[17px] h-[17px] text-[#c3af9a]" />
                <span className="font-modern text-[12px] font-semibold tracking-[0.2em] uppercase">
                  ALGIERS<span className="text-[#c3af9a] mx-0.5">.</span>GASTRONOMY
                </span>
              </Link>
              <Badge variant="linen" className="hidden sm:inline-flex">
                Dashboard
              </Badge>
            </div>

            {/* Actions droite */}
            <div className="flex items-center gap-3 md:gap-4">
              <Button asChild variant="outline" size="sm" className="h-9 px-4 gap-1.5">
                <Link to="/">
                  <ExternalLink className="w-3.5 h-3.5 text-[#6e6a65]" />
                  <span>Site</span>
                </Link>
              </Button>

              {/* Rôle actif */}
              <div className="flex items-center gap-2 rounded-full bg-[#ecece9] pl-1.5 pr-3.5 py-1">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold ${
                    isManager
                      ? 'bg-white text-[#141413]'
                      : 'bg-[#141413] text-white'
                  }`}
                >
                  {isManager ? 'M' : 'A'}
                </span>
                <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#141413]">
                  {isManager ? 'Manager' : 'Admin'}
                </span>
              </div>

              {/* Switch Administrateur ↔ Manager */}
              <Button
                type="button"
                variant={isManager ? 'default' : 'outline'}
                size="sm"
                onClick={handleToggleRole}
                disabled={switching}
                className={`h-9 px-4 gap-1.5 ${
                  !isManager && 'border-[#141413]/25 hover:bg-[#141413] hover:text-white'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>
                  {switching
                    ? 'Changement…'
                    : isManager
                      ? 'Passer compte Admin'
                      : 'Passer compte Manager'}
                </span>
              </Button>
            </div>
          </div>
        </header>

        {/* Espaceur top bar */}
        <div className="flex-shrink-0 h-16" />

        {/* Bandeau d'information mode Manager */}
        {isManager && (
          <div className="flex-shrink-0 bg-[#ecece9] border-b border-black/[0.06] px-5 md:px-8 py-2.5">
            <div className="max-w-[1440px] mx-auto flex items-center gap-2.5 text-[11px] text-[#51443b]">
              <ShieldAlert className="w-4 h-4 text-[#845325] shrink-0" />
              <p>
                <strong className="font-semibold text-[#141413] uppercase tracking-[0.08em]">
                  Mode Manager actif
                </strong>{' '}
                — Accès limité aux réservations et au plan de salle (Menu, Contenu et Contact réservés à l'administrateur).
              </p>
            </div>
          </div>
        )}

        {/* Erreur éventuelle de switch */}
        {switchError && (
          <div className="flex-shrink-0 bg-red-50 border-b border-red-200 px-5 md:px-8 py-2 text-xs text-red-700">
            {switchError}
          </div>
        )}

        {/* ── Contenu principal ── */}
        <main
          className={
            fullHeight
              ? 'flex-grow overflow-hidden flex flex-col min-h-0'
              : 'flex-1 w-full max-w-[1440px] mx-auto px-5 md:px-8 pt-8 pb-10'
          }
        >
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_LUXURY }}
            className={fullHeight ? 'flex-1 flex flex-col min-h-0 overflow-hidden' : ''}
          >
            {children}
          </motion.div>
        </main>

        {/* ── Pied de page éditorial du dashboard (hors pages fullHeight) ── */}
        {!fullHeight && (
          <footer className="w-full max-w-[1440px] mx-auto px-5 md:px-8 pt-6 pb-28">
            <div className="rounded-[24px] bg-white border border-black/[0.06] px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <StarburstIcon className="w-4 h-4 text-[#c3af9a]" />
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#141413]">
                  ALGIERS.GASTRONOMY
                </span>
                <span className="text-black/15">·</span>
                <span className="text-xs text-[#6e6a65]">Espace de gestion</span>
              </div>
              <div className="flex items-center gap-5 text-xs text-[#6e6a65]">
                <Link to="/" className="hover:text-[#141413] transition-colors">
                  Voir le site public
                </Link>
                <Link to="/reservation" className="hover:text-[#141413] transition-colors">
                  Formulaire client
                </Link>
                <span className="text-[#6e6a65]/60">© 2026</span>
              </div>
            </div>
          </footer>
        )}

        {/* Espaceur bottom dock (mode fullHeight) */}
        {fullHeight && <div className="flex-shrink-0 h-24" />}

        {/* ── Dock de navigation flottant arrondi (desktop & tablette) ── */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-fit pointer-events-none">
          <nav className="pointer-events-auto flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-xl border border-black/[0.08] p-1.5 shadow-[0_20px_50px_rgba(20,18,16,0.14)]">
            {visibleLinks.map((link) => {
              const Icon = link.icon
              const active = location.pathname === link.href
              const showBadge = link.href === '/admin/reservations' && enAttenteCount > 0

              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`relative flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors duration-200 ${
                    active ? 'text-white' : 'text-[#6e6a65] hover:text-[#141413]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-dock-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#141413] shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                    <span>{link.label}</span>
                    {showBadge && (
                      <span
                        className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center leading-none ${
                          active ? 'bg-[#c3af9a] text-[#141413]' : 'bg-[#845325] text-white'
                        }`}
                      >
                        {enAttenteCount > 99 ? '99+' : enAttenteCount}
                      </span>
                    )}
                  </span>
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </MotionConfig>
  )
}

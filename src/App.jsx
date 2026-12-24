import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import { useRTL } from './hooks/useRTL'
import { ReservationProvider } from './context/ReservationContext'
import ScrollToTop from './components/ScrollToTop'
import BackToTop from './components/BackToTop'

// Pages publiques
import Home from './pages/public/Home'
import Menu from './pages/public/Menu'
import Reservation from './pages/public/Reservation'
import ReservationConfirmation from './pages/public/ReservationConfirmation'
import NotreHistoire from './pages/public/NotreHistoire'
import Contact from './pages/public/Contact'

// Pages admin
import Reservations from './pages/admin/Reservations'
import MenuAdmin from './pages/admin/MenuAdmin'
import Contenu from './pages/admin/Contenu'
import PlanDeSalle from './pages/admin/PlanDeSalle'
import AdminContact from './pages/admin/AdminContact'
import { Button } from './components/ui/button'
import { StarburstIcon } from './components/motion/MotionPrimitives'

function DashboardAuthStatus({ switchingRole, error, onRetry }) {
  const label = switchingRole === 'manager'
    ? 'Passage au compte Manager…'
    : 'Accès au compte Administrateur…'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf9f7] px-6 text-center font-modern">
      <div className="max-w-sm w-full rounded-[28px] bg-white border border-black/[0.07] shadow-editorial p-10 space-y-5">
        <StarburstIcon spin={!error} className="w-6 h-6 text-[#c3af9a] mx-auto" />
        <p className="font-modern text-[12px] font-semibold tracking-[0.22em] uppercase text-[#141413]">
          ALGIERS<span className="text-[#c3af9a] mx-0.5">.</span>GASTRONOMY
        </p>

        {error ? (
          <>
            <p className="text-sm text-[#6e6a65] leading-relaxed">{error}</p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button type="button" size="sm" onClick={onRetry}>
                Réessayer
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/">Retour au site</Link>
              </Button>
            </div>
          </>
        ) : (
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#845325] animate-pulse">
            {label}
          </p>
        )}
      </div>
    </div>
  )
}

// Accès direct au dashboard : connecte automatiquement en Administrateur si aucune session active
function DashboardRoute({ children, adminOnly = false }) {
  const { isAuthenticated, role, switching, switchingRole, authError, switchRole } = useAuth()

  useEffect(() => {
    if (!isAuthenticated && !switching && !authError) {
      switchRole('admin')
    }
  }, [isAuthenticated, switching, authError, switchRole])

  if (authError && !isAuthenticated) {
    return <DashboardAuthStatus error={authError} onRetry={() => switchRole('admin')} />
  }

  if (!isAuthenticated || switching) {
    return <DashboardAuthStatus switchingRole={switchingRole} />
  }

  if (adminOnly && role === 'manager') {
    return <Navigate to="/admin/reservations" replace />
  }

  return children
}

function AppContent() {
  useRTL() // applique dir="rtl" et lang sur <html> automatiquement
  return (
    <>
      <ScrollToTop />
      <BackToTop />
      <Routes>
        {/* Routes publiques */}
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path="/reservation/confirmation" element={<ReservationConfirmation />} />
        <Route path="/notre-histoire" element={<NotreHistoire />} />
        <Route path="/contact" element={<Contact />} />

        {/* Routes admin — accès direct sans écran de connexion */}
        <Route path="/admin" element={<Navigate to="/admin/reservations" replace />} />
        <Route path="/admin/reservations" element={<DashboardRoute><Reservations /></DashboardRoute>} />
        <Route path="/admin/plan-de-salle" element={<DashboardRoute><PlanDeSalle /></DashboardRoute>} />
        <Route path="/admin/menu" element={<DashboardRoute adminOnly><MenuAdmin /></DashboardRoute>} />
        <Route path="/admin/contenu" element={<DashboardRoute adminOnly><Contenu /></DashboardRoute>} />
        <Route path="/admin/contact" element={<DashboardRoute adminOnly><AdminContact /></DashboardRoute>} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ReservationProvider>
        <AppContent />
      </ReservationProvider>
    </BrowserRouter>
  )
}

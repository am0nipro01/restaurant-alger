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

function DashboardAuthStatus({ switchingRole, error, onRetry }) {
  const label = switchingRole === 'manager'
    ? 'Passage au compte Manager…'
    : 'Accès au compte Administrateur…'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf9f5] px-6 text-center font-body">
      <div className="w-10 h-px bg-[#845325] mb-8" />
      <p className="font-['Noto_Serif'] text-xl font-bold text-[#1b1c1a] tracking-tight mb-3">
        ALGIERS GASTRONOMY
      </p>

      {error ? (
        <>
          <p className="font-['Manrope'] text-sm text-[#51443b] max-w-sm leading-relaxed mb-6">
            {error}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onRetry}
              className="bg-[#845325] text-white px-6 py-2.5 font-['Manrope'] text-[10px] font-bold tracking-[0.2em] uppercase hover:bg-[#c58b58] transition-colors cursor-pointer"
            >
              Réessayer
            </button>
            <Link
              to="/"
              className="border border-[#d6c3b6] text-[#51443b] px-6 py-2.5 font-['Manrope'] text-[10px] font-bold tracking-[0.2em] uppercase hover:text-[#1b1c1a] transition-colors"
            >
              Retour au site
            </Link>
          </div>
        </>
      ) : (
        <p className="font-['Manrope'] text-[10px] font-bold tracking-[0.25em] uppercase text-[#845325] animate-pulse">
          {label}
        </p>
      )}

      <div className="w-10 h-px bg-[#845325] mt-8" />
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

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import pb from '../../lib/pocketbase'
import { useAuth } from '../../hooks/useAuth'
import { useReservationContext } from '../../context/ReservationContext'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Card } from '../../components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select'
import { EASE_LUXURY } from '../../components/motion/MotionPrimitives'

const STATUTS = ['en_attente', 'confirmee', 'annulee']
const NO_TABLE = '__none__'

const STATUT_LABELS = {
  en_attente: 'En attente',
  confirmee:  'Confirmée',
  annulee:    'Annulée',
}

const STATUT_BADGE = {
  en_attente: 'bg-amber-50 text-amber-800 border border-amber-200/80',
  confirmee:  'bg-emerald-50 text-emerald-800 border border-emerald-200/80',
  annulee:    'bg-red-50 text-red-700 border border-red-200/70',
}

const FILTRE_LABELS = {
  tous:       'Tous',
  en_attente: 'En attente',
  confirmee:  'Confirmées',
  annulee:    'Annulées',
}

const MOIS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]
const JOURS_COURT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

function toYMD(dateStr) {
  return dateStr ? dateStr.slice(0, 10) : null
}

function getCases(annee, mois) {
  const premier = new Date(annee, mois, 1)
  let debutDecalage = premier.getDay() - 1
  if (debutDecalage < 0) debutDecalage = 6

  const nbJours = new Date(annee, mois + 1, 0).getDate()
  const cases = []
  for (let i = 0; i < debutDecalage; i++) cases.push(null)
  for (let j = 1; j <= nbJours; j++) cases.push(j)
  while (cases.length % 7 !== 0) cases.push(null)
  return cases
}

function formatDateLong(ymd) {
  if (!ymd) return ''
  const d = new Date(ymd + 'T12:00:00')
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

// ── Vue Calendrier ────────────────────────────────────
function VueCalendrier({
  reservations,
  onChangerStatut,
  onDemanderSuppression,
  canDelete,
  tables,
  onAssignerTable,
}) {
  const today = new Date()
  const [annee, setAnnee]           = useState(today.getFullYear())
  const [mois, setMois]             = useState(today.getMonth())
  const [jourSel, setJourSel]       = useState(null)
  const [processing, setProcessing] = useState(null)
  const panelRef = useRef(null)

  useEffect(() => {
    if (jourSel && panelRef.current && window.innerWidth < 1024) {
      setTimeout(() => {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 60)
    }
  }, [jourSel])

  const handleStatut = async (id, statut) => {
    setProcessing(id)
    try { await onChangerStatut(id, statut) } finally { setProcessing(null) }
  }

  const todayYMD = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const parDate = {}
  reservations.forEach((r) => {
    const k = toYMD(r.date)
    if (!k) return
    if (!parDate[k]) parDate[k] = []
    parDate[k].push(r)
  })

  const cases = getCases(annee, mois)

  const allerMoisPrec = () => {
    if (mois === 0) { setMois(11); setAnnee((a) => a - 1) }
    else setMois((m) => m - 1)
    setJourSel(null)
  }
  const allerMoisSuiv = () => {
    if (mois === 11) { setMois(0); setAnnee((a) => a + 1) }
    else setMois((m) => m + 1)
    setJourSel(null)
  }
  const allerAujourdhui = () => {
    setAnnee(today.getFullYear())
    setMois(today.getMonth())
    setJourSel(todayYMD)
  }

  const resJourSel = jourSel ? (parDate[jourSel] || []) : []

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">

      {/* ── Grille calendrier ── */}
      <Card className="flex-grow w-full overflow-hidden">
        {/* Navigation mois */}
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-black/[0.06]">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="iconSm"
              onClick={allerMoisPrec}
              aria-label="Mois précédent"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h3 className="font-editorial text-2xl sm:text-3xl text-[#141413] min-w-[190px] text-center">
              {MOIS_FR[mois]} {annee}
            </h3>
            <Button
              type="button"
              variant="outline"
              size="iconSm"
              onClick={allerMoisSuiv}
              aria-label="Mois suivant"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <Button type="button" variant="linen" size="sm" onClick={allerAujourdhui}>
            Aujourd'hui
          </Button>
        </div>

        {/* En-têtes jours */}
        <div className="grid grid-cols-7 border-b border-black/[0.05] bg-[#faf9f7]">
          {JOURS_COURT.map((j) => (
            <div
              key={j}
              className="px-3 py-3 text-center text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6e6a65]"
            >
              {j}
            </div>
          ))}
        </div>

        {/* Cases */}
        <div className="grid grid-cols-7 p-2.5 gap-1.5">
          {cases.map((jour, idx) => {
            if (!jour) {
              return <div key={`vide-${idx}`} className="min-h-[96px] rounded-2xl bg-[#faf9f7]/50" />
            }

            const ymd = `${annee}-${String(mois + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`
            const resJour = parDate[ymd] || []
            const isToday = ymd === todayYMD
            const isSelected = ymd === jourSel

            const nbAttente   = resJour.filter((r) => r.statut === 'en_attente').length
            const nbConfirmee = resJour.filter((r) => r.statut === 'confirmee').length
            const nbAnnulee   = resJour.filter((r) => r.statut === 'annulee').length

            return (
              <button
                key={ymd}
                type="button"
                onClick={() => setJourSel(isSelected ? null : ymd)}
                className={`min-h-[96px] rounded-2xl p-2.5 flex flex-col text-left transition-all duration-200 cursor-pointer border ${
                  isSelected
                    ? 'bg-[#ecece9] border-[#141413]/30 shadow-sm'
                    : 'bg-white border-black/[0.04] hover:border-black/[0.12] hover:bg-[#faf9f7]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold mb-2 ${
                    isToday
                      ? 'bg-[#141413] text-white'
                      : isSelected
                        ? 'bg-white text-[#141413]'
                        : 'text-[#6e6a65]'
                  }`}
                >
                  {jour}
                </span>

                {resJour.length > 0 && (
                  <div className="flex flex-col gap-1 mt-auto w-full">
                    {nbConfirmee > 0 && (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        {nbConfirmee} conf.
                      </div>
                    )}
                    {nbAttente > 0 && (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                        {nbAttente} att.
                      </div>
                    )}
                    {nbAnnulee > 0 && (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                        {nbAnnulee} ann.
                      </div>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </Card>

      {/* ── Panneau latéral jour sélectionné ── */}
      <AnimatePresence>
        {jourSel && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.3, ease: EASE_LUXURY }}
            className="w-full lg:w-[416px] shrink-0"
          >
            <Card className="p-6">
              <div className="flex justify-between items-start gap-3 pb-5 mb-5 border-b border-black/[0.06]">
                <div>
                  <Badge variant="linen" className="mb-2">
                    {resJourSel.length} réservation{resJourSel.length !== 1 ? 's' : ''}
                  </Badge>
                  <h4 className="font-editorial text-2xl text-[#141413] leading-tight capitalize">
                    {formatDateLong(jourSel)}
                  </h4>
                </div>
                <Button
                  type="button"
                  variant="linen"
                  size="iconSm"
                  onClick={() => setJourSel(null)}
                  aria-label="Fermer le panneau"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {resJourSel.length === 0 ? (
                <p className="text-xs text-[#6e6a65] uppercase tracking-[0.16em] text-center py-10">
                  Aucune réservation ce jour
                </p>
              ) : (
                <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-1">
                  {resJourSel
                    .slice()
                    .sort((a, b) => (a.heure || '').localeCompare(b.heure || ''))
                    .map((r) => (
                      <div
                        key={r.id}
                        className={`rounded-2xl p-4 border transition-colors ${
                          r.statut === 'annulee'
                            ? 'bg-[#faf9f7] border-black/[0.05] opacity-65'
                            : 'bg-[#faf9f7] border-black/[0.07]'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 mb-2.5">
                          <span className="font-semibold text-sm text-[#141413]">
                            {r.nom}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#141413] border border-black/[0.06]">
                            <Clock className="w-3 h-3 text-[#845325]" />
                            {r.heure}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 mb-3">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUT_BADGE[r.statut]}`}>
                            {STATUT_LABELS[r.statut]}
                          </span>
                          <span className="text-xs text-[#6e6a65] inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#845325]" />
                            {r.nb_personnes} pers.
                          </span>
                        </div>

                        <div className="space-y-1 text-xs text-[#6e6a65]">
                          {r.email && (
                            <p className="flex items-center gap-1.5 truncate">
                              <Mail className="w-3 h-3 shrink-0" />
                              <span className="truncate">{r.email}</span>
                            </p>
                          )}
                          {r.telephone && (
                            <p className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 shrink-0" />
                              {r.telephone}
                            </p>
                          )}
                          {r.message && (
                            <p className="italic text-[#6e6a65] pt-1 line-clamp-2">
                              « {r.message} »
                            </p>
                          )}
                        </div>

                        {/* Assignation de table — Shadcn Select */}
                        {r.statut !== 'annulee' && (
                          <div className="mt-3.5">
                            <Select
                              value={r.table || NO_TABLE}
                              onValueChange={(val) => onAssignerTable(r.id, val === NO_TABLE ? null : val)}
                            >
                              <SelectTrigger className="h-9 rounded-xl bg-white text-xs px-3">
                                <SelectValue placeholder="Assigner une table" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={NO_TABLE}>— Table non assignée —</SelectItem>
                                {(tables || []).map((t) => (
                                  <SelectItem key={t.id} value={t.id}>
                                    Table {t.numero}
                                    {t.capacite ? ` (${t.capacite} pers.)` : ''}
                                    {t.statut === 'occupee' && r.table !== t.id ? ' · Occupée' : ''}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        {/* Actions rapides */}
                        <div className="flex items-center gap-1.5 mt-3.5 pt-3 border-t border-black/[0.06]">
                          {r.statut === 'en_attente' && (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                disabled={processing === r.id}
                                onClick={() => handleStatut(r.id, 'confirmee')}
                                className="flex-1 h-8 px-2 gap-1 text-[9.5px] tracking-[0.05em]"
                              >
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                {processing === r.id ? '…' : 'Confirmer'}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={processing === r.id}
                                onClick={() => handleStatut(r.id, 'annulee')}
                                className="flex-1 h-8 px-2 gap-1 text-[9.5px] tracking-[0.05em] hover:text-amber-700 hover:border-amber-300 hover:bg-amber-50/60"
                                title="Annuler la réservation"
                              >
                                <X className="w-3.5 h-3.5 shrink-0" />
                                Annuler
                              </Button>
                            </>
                          )}
                          {r.statut === 'confirmee' && (
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={processing === r.id}
                                onClick={() => handleStatut(r.id, 'en_attente')}
                                className="flex-1 h-8 px-2 gap-1 text-[9.5px] tracking-[0.05em]"
                                title="Remettre en attente"
                              >
                                <RotateCcw className="w-3 h-3 shrink-0" />
                                En attente
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={processing === r.id}
                                onClick={() => handleStatut(r.id, 'annulee')}
                                className="flex-1 h-8 px-2 gap-1 text-[9.5px] tracking-[0.05em] hover:text-amber-700 hover:border-amber-300 hover:bg-amber-50/60"
                                title="Annuler la réservation"
                              >
                                <X className="w-3.5 h-3.5 shrink-0" />
                                Annuler
                              </Button>
                            </>
                          )}
                          {r.statut === 'annulee' && (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                disabled={processing === r.id}
                                onClick={() => handleStatut(r.id, 'confirmee')}
                                className="flex-1 h-8 px-2 gap-1 text-[9.5px] tracking-[0.05em]"
                              >
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                {processing === r.id ? '…' : 'Confirmer'}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="iconSm"
                                disabled={processing === r.id}
                                onClick={() => handleStatut(r.id, 'en_attente')}
                                className="h-8 w-8 shrink-0"
                                title="Remettre en attente"
                                aria-label="Remettre en attente"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </Button>
                            </>
                          )}
                          {canDelete && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={processing === r.id}
                              onClick={() => onDemanderSuppression(r)}
                              className="flex-1 h-8 px-2 gap-1 text-[9.5px] tracking-[0.05em] border-red-200/80 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                              title="Supprimer définitivement"
                            >
                              <Trash2 className="w-3.5 h-3.5 shrink-0" />
                              Supprimer
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Page principale ───────────────────────────────────
export default function Reservations() {
  const { role } = useAuth()
  const isAdmin = role === 'admin'
  const [reservations, setReservations]   = useState([])
  const [tables, setTables]               = useState([])
  const [loading, setLoading]             = useState(true)
  const [erreur, setErreur]               = useState(false)
  const [filtre, setFiltre]               = useState('tous')
  const [vue, setVue]                     = useState('calendrier')
  const [aSupprimer, setASupprimer]       = useState(null)
  const [deleting, setDeleting]           = useState(false)
  const [deleteError, setDeleteError]     = useState('')
  const navigate = useNavigate()
  const { rafraichirCount } = useReservationContext()

  const chargerReservations = async ({ afficherErreur = true } = {}) => {
    setLoading(true)
    setErreur(false)
    let ok = true
    try {
      const resData = await pb.collection('reservations').getFullList({
        sort: '-date,-heure',
        expand: 'table',
        requestKey: null,
      })
      setReservations(resData)
    } catch (e) {
      console.error('[Reservations] Erreur fetch réservations:', e)
      ok = false
    }
    try {
      const tablesData = await pb.collection('tables').getFullList({
        sort: 'numero',
        requestKey: null,
      })
      setTables(tablesData)
    } catch (e) {
      console.error('[Reservations] Erreur fetch tables:', e)
    }
    if (afficherErreur && !ok) setErreur(true)
    setLoading(false)
  }

  useEffect(() => {
    let cancelled = false
    let unsubFn   = null

    const init = async () => {
      await chargerReservations({ afficherErreur: false })
      if (cancelled) return

      try {
        unsubFn = await pb.collection('reservations').subscribe('*', (e) => {
          if (e.action === 'create') {
            setReservations((prev) =>
              [e.record, ...prev].sort((a, b) => {
                const d = (b.date || '').localeCompare(a.date || '')
                return d !== 0 ? d : (b.heure || '').localeCompare(a.heure || '')
              })
            )
          } else if (e.action === 'update') {
            setReservations((prev) => prev.map((r) => {
              if (r.id !== e.record.id) return r
              const localTs  = r.updated  ? new Date(r.updated).getTime()         : 0
              const remoteTs = e.record.updated ? new Date(e.record.updated).getTime() : 0
              return remoteTs >= localTs ? e.record : r
            }))
          } else if (e.action === 'delete') {
            setReservations((prev) => prev.filter((r) => r.id !== e.record.id))
          }
          rafraichirCount()
        })
      } catch (err) {
        console.error('[Reservations] Subscription temps réel:', err)
      }
    }

    init()

    return () => {
      cancelled = true
      if (unsubFn) unsubFn()
      else pb.collection('reservations').unsubscribe('*').catch(() => {})
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const changerStatut = async (id, nouveauStatut) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, statut: nouveauStatut } : r))
    )
    try {
      const result = await pb.collection('reservations').update(id, { statut: nouveauStatut })
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, statut: nouveauStatut, updated: result.updated } : r))
      )
      rafraichirCount()
    } catch (e) {
      console.error('Erreur mise à jour statut:', e)
      chargerReservations({ afficherErreur: false })
    }
  }

  const assignerTable = async (reservationId, tableId) => {
    try {
      const res = reservations.find((r) => r.id === reservationId)
      if (res?.table && res.table !== tableId) {
        await pb.collection('tables').update(res.table, { statut: 'libre' })
      }
      const resResult = await pb.collection('reservations').update(reservationId, { table: tableId || null })
      if (tableId) {
        const statutTable = res?.statut === 'confirmee' ? 'occupee' : 'reservee'
        await pb.collection('tables').update(tableId, { statut: statutTable })
      }
      setReservations((prev) =>
        prev.map((r) => (r.id === reservationId ? { ...r, table: tableId || null, updated: resResult.updated } : r))
      )
      const tablesData = await pb.collection('tables').getFullList({ sort: 'numero', requestKey: null })
      setTables(tablesData)
    } catch (e) {
      console.error('Erreur assignation table:', e)
    }
  }

  const ouvrirSuppression = (res) => {
    setDeleteError('')
    setASupprimer(res)
  }

  const confirmerSuppression = async () => {
    if (!aSupprimer || deleting) return
    setDeleting(true)
    setDeleteError('')
    const cible = aSupprimer
    try {
      if (cible.table) {
        try {
          await pb.collection('tables').update(cible.table, { statut: 'libre' })
        } catch (tableErr) {
          console.warn('[Reservations] Impossible de libérer la table liée:', tableErr)
        }
      }
      await pb.collection('reservations').delete(cible.id)
      setReservations((prev) => prev.filter((r) => r.id !== cible.id))
      if (cible.table) {
        try {
          const tablesData = await pb.collection('tables').getFullList({ sort: 'numero', requestKey: null })
          setTables(tablesData)
        } catch (tableErr) {
          console.error('[Reservations] Erreur refresh tables:', tableErr)
        }
      }
      rafraichirCount()
      setASupprimer(null)
    } catch (e) {
      console.error('Erreur suppression réservation:', e)
      setDeleteError(
        e?.status === 403
          ? 'Action réservée au compte Administrateur.'
          : 'Impossible de supprimer cette réservation. Veuillez réessayer.'
      )
    } finally {
      setDeleting(false)
    }
  }

  const tableCible = aSupprimer?.table ? tables.find((t) => t.id === aSupprimer.table) : null

  const filtrees = filtre === 'tous' ? reservations : reservations.filter((r) => r.statut === filtre)

  const counts = {
    tous:       reservations.length,
    en_attente: reservations.filter((r) => r.statut === 'en_attente').length,
    confirmee:  reservations.filter((r) => r.statut === 'confirmee').length,
    annulee:    reservations.filter((r) => r.statut === 'annulee').length,
  }
  const totalCouverts      = reservations.reduce((sum, r) => sum + (r.nb_personnes || 0), 0)
  const CAPACITE_MAX       = 120
  const confirmeesCouverts = reservations
    .filter((r) => r.statut === 'confirmee')
    .reduce((sum, r) => sum + (r.nb_personnes || 0), 0)
  const occupation = Math.min(100, Math.round((confirmeesCouverts / CAPACITE_MAX) * 100))

  const formatDate = (dateStr) => {
    const ymd = toYMD(dateStr)
    if (!ymd) return '—'
    const d = new Date(ymd + 'T12:00:00')
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  return (
    <AdminLayout>
      {/* ── Header éditorial sombre arrondi ── */}
      <div className="rounded-[28px] bg-[#141210] text-white px-7 sm:px-10 py-8 mb-7 flex flex-col xl:flex-row xl:items-center justify-between gap-6 shadow-editorial">
        <div>
          <Badge variant="darkGlass" className="mb-3">
            Service en temps réel
          </Badge>
          <h2 className="font-editorial text-4xl sm:text-5xl font-light leading-tight">
            Gestion des <em className="italic text-[#c3af9a]">Réservations</em>
          </h2>
          <p className="text-sm text-white/60 mt-1.5 max-w-lg font-light">
            Orchestrez les tables, validez les demandes et suivez l'occupation du soir en direct.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Tabs value={vue} onValueChange={setVue}>
            <TabsList variant="dark">
              <TabsTrigger value="calendrier" variant="dark">
                <CalendarDays className="w-3.5 h-3.5" />
                Calendrier
              </TabsTrigger>
              <TabsTrigger value="liste" variant="dark">
                <List className="w-3.5 h-3.5" />
                Liste
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            type="button"
            variant="outlineLight"
            size="icon"
            onClick={() => chargerReservations({ afficherErreur: true })}
            disabled={loading}
            title="Actualiser"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>

          <Button type="button" variant="light" onClick={() => navigate('/reservation')}>
            <Plus className="w-4 h-4" />
            Nouv. Réservation
          </Button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <Card className="p-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6e6a65] mb-1">
            Occupation
          </p>
          <p className="font-editorial text-4xl text-[#141413]">{occupation}%</p>
          <div className="w-full h-1.5 rounded-full bg-[#ecece9] mt-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${occupation}%` }}
              transition={{ duration: 0.7, ease: EASE_LUXURY }}
              className="h-full rounded-full bg-[#141413]"
            />
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6e6a65] mb-1">
            Total Couverts
          </p>
          <p className="font-editorial text-4xl text-[#141413]">{totalCouverts}</p>
          <p className="text-xs text-[#6e6a65] mt-2">Sur {reservations.length} demandes</p>
        </Card>

        <Card className="p-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6e6a65] mb-1">
            Confirmées
          </p>
          <p className="font-editorial text-4xl text-emerald-700">{counts.confirmee}</p>
          <p className="text-xs text-[#6e6a65] mt-2">{confirmeesCouverts} couverts validés</p>
        </Card>

        <Card className="p-6 bg-[#ecece9]/70 border-transparent">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#845325] mb-1">
            En attente
          </p>
          <p className="font-editorial text-4xl text-[#845325]">
            {String(counts.en_attente).padStart(2, '0')}
          </p>
          <p className="text-xs text-[#6e6a65] mt-2">À confirmer</p>
        </Card>
      </div>

      {/* ── Contenu principal ── */}
      {loading ? (
        <Card className="p-16 text-center text-xs uppercase tracking-[0.2em] text-[#6e6a65]">
          Chargement des réservations…
        </Card>
      ) : erreur ? (
        <Card className="p-16 text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#6e6a65]">Erreur de chargement</p>
          <Button type="button" onClick={() => chargerReservations({ afficherErreur: true })}>
            Réessayer
          </Button>
        </Card>
      ) : vue === 'calendrier' ? (
        <VueCalendrier
          reservations={reservations}
          onChangerStatut={changerStatut}
          onDemanderSuppression={ouvrirSuppression}
          canDelete={isAdmin}
          tables={tables}
          onAssignerTable={assignerTable}
        />
      ) : (
        <div className="space-y-5">
          {/* Filtres statut — Shadcn Tabs */}
          <Tabs value={filtre} onValueChange={setFiltre}>
            <TabsList>
              {['tous', ...STATUTS].map((s) => (
                <TabsTrigger key={s} value={s}>
                  {FILTRE_LABELS[s]} ({counts[s]})
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {filtrees.length === 0 ? (
            <Card className="p-16 text-center text-xs uppercase tracking-[0.2em] text-[#6e6a65]">
              Aucune réservation dans ce filtre
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#faf9f7] border-b border-black/[0.06] text-[#6e6a65] text-[10px] uppercase tracking-[0.16em]">
                      <th className="px-6 py-4 font-semibold">Invité</th>
                      <th className="px-6 py-4 font-semibold">Date &amp; Heure</th>
                      <th className="px-6 py-4 font-semibold">Couverts</th>
                      <th className="px-6 py-4 font-semibold">Table</th>
                      <th className="px-6 py-4 font-semibold">Contact</th>
                      <th className="px-6 py-4 font-semibold">Statut</th>
                      <th className="px-6 py-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05]">
                    {filtrees.map((r) => (
                      <tr
                        key={r.id}
                        className={`hover:bg-[#faf9f7]/80 transition-colors ${r.statut === 'annulee' ? 'opacity-60' : ''}`}
                      >
                        <td className="px-6 py-5">
                          <span className="block text-sm font-semibold text-[#141413]">{r.nom}</span>
                          {r.message && (
                            <span className="text-xs text-[#6e6a65] italic truncate max-w-[180px] block mt-0.5">
                              {r.message}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          <span className="block text-xs font-semibold text-[#141413]">{formatDate(r.date)}</span>
                          <span className="text-xs text-[#6e6a65]">{r.heure}</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413]">
                            <Users className="w-3.5 h-3.5 text-[#845325]" />
                            {String(r.nb_personnes).padStart(2, '0')}
                          </span>
                        </td>
                        <td className="px-6 py-5 min-w-[165px]">
                          {r.statut !== 'annulee' ? (
                            <Select
                              value={r.table || NO_TABLE}
                              onValueChange={(val) => assignerTable(r.id, val === NO_TABLE ? null : val)}
                            >
                              <SelectTrigger className="h-9 rounded-xl text-xs px-3 bg-white">
                                <SelectValue placeholder="— Aucune" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value={NO_TABLE}>— Aucune</SelectItem>
                                {tables.map((t) => (
                                  <SelectItem key={t.id} value={t.id}>
                                    T{t.numero} ({t.capacite}p)
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <span className="text-xs text-[#6e6a65]/50">—</span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          <span className="block text-xs text-[#141413]">{r.email}</span>
                          {r.telephone && <span className="text-xs text-[#6e6a65]">{r.telephone}</span>}
                        </td>
                        <td className="px-6 py-5">
                          <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${STATUT_BADGE[r.statut]}`}>
                            {STATUT_LABELS[r.statut]}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {r.statut === 'en_attente' && (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => changerStatut(r.id, 'confirmee')}
                                  className="h-8 px-3 gap-1 text-[10px] tracking-[0.08em]"
                                >
                                  <Check className="w-3.5 h-3.5 shrink-0" />
                                  Confirmer
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => changerStatut(r.id, 'annulee')}
                                  className="h-8 px-2.5 gap-1 text-[10px] tracking-[0.08em] hover:text-amber-700 hover:border-amber-300 hover:bg-amber-50/60"
                                  title="Annuler la réservation"
                                >
                                  <X className="w-3.5 h-3.5 shrink-0" />
                                  Annuler
                                </Button>
                              </>
                            )}
                            {r.statut === 'confirmee' && (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => changerStatut(r.id, 'en_attente')}
                                  className="h-8 px-2.5 gap-1 text-[10px] tracking-[0.08em]"
                                  title="Remettre en attente"
                                >
                                  <RotateCcw className="w-3 h-3 shrink-0" />
                                  En attente
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => changerStatut(r.id, 'annulee')}
                                  className="h-8 px-2.5 gap-1 text-[10px] tracking-[0.08em] hover:text-amber-700 hover:border-amber-300 hover:bg-amber-50/60"
                                  title="Annuler la réservation"
                                >
                                  <X className="w-3.5 h-3.5 shrink-0" />
                                  Annuler
                                </Button>
                              </>
                            )}
                            {r.statut === 'annulee' && (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => changerStatut(r.id, 'confirmee')}
                                  className="h-8 px-3 gap-1 text-[10px] tracking-[0.08em]"
                                >
                                  <Check className="w-3.5 h-3.5 shrink-0" />
                                  Confirmer
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="iconSm"
                                  onClick={() => changerStatut(r.id, 'en_attente')}
                                  className="h-8 w-8"
                                  title="Remettre en attente"
                                  aria-label="Remettre en attente"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </Button>
                              </>
                            )}
                            {isAdmin && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => ouvrirSuppression(r)}
                                className="h-8 px-2.5 gap-1 text-[10px] tracking-[0.08em] border-red-200/80 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                                title="Supprimer définitivement"
                              >
                                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                                Supprimer
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ── Modale de confirmation de suppression ── */}
      <Dialog
        open={Boolean(aSupprimer)}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setASupprimer(null)
            setDeleteError('')
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200/70 text-red-600 flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <DialogTitle>Supprimer la réservation ?</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed pt-1">
              Cette action est définitive. La réservation sera supprimée de la base de données et ne pourra plus être restaurée.
            </DialogDescription>
          </DialogHeader>

          {aSupprimer && (
            <div className="rounded-2xl bg-[#faf9f7] border border-black/[0.07] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#141413] truncate">
                  {aSupprimer.nom}
                </span>
                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider shrink-0 ${STATUT_BADGE[aSupprimer.statut]}`}>
                  {STATUT_LABELS[aSupprimer.statut]}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6e6a65]">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5 text-[#845325]" />
                  {formatDate(aSupprimer.date)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#845325]" />
                  {aSupprimer.heure}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#845325]" />
                  {aSupprimer.nb_personnes} pers.
                </span>
              </div>
              {aSupprimer.table && (
                <p className="text-[11px] text-[#845325] pt-1 border-t border-black/[0.05]">
                  {tableCible
                    ? `La table n°${tableCible.numero} assignée sera automatiquement libérée.`
                    : 'La table assignée sera automatiquement libérée.'}
                </p>
              )}
            </div>
          )}

          {deleteError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
              {deleteError}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => {
                setASupprimer(null)
                setDeleteError('')
              }}
            >
              Annuler
            </Button>
            <Button
              type="button"
              disabled={deleting}
              onClick={confirmerSuppression}
              className="bg-red-600 text-white hover:bg-red-700 shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deleting ? 'Suppression…' : 'Supprimer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  )
}

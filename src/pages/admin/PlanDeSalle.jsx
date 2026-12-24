import { useEffect, useState, useRef, createRef } from 'react'
import Draggable from 'react-draggable'
import { AnimatePresence, motion } from 'motion/react'
import { Calendar, Clock, RotateCcw, Sparkles, Users, X } from 'lucide-react'
import AdminLayout from '../../components/layout/AdminLayout'
import pb from '../../lib/pocketbase'
import { useAuth } from '../../hooks/useAuth'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { EASE_LUXURY } from '../../components/motion/MotionPrimitives'
import {
  dimensionsTable,
  STATUTS,
  initialiserTables,
  reinitialiserTables,
  sauvegarderPosition,
  changerStatutTable,
} from '../../lib/tables'

const CANVAS_WIDTH  = 700
const CANVAS_HEIGHT = 860

const STYLE = {
  libre:    { bg: '#ffffff',                 border: '#845325', text: '#845325', dot: '#845325', pill: 'bg-[#845325]/10 text-[#845325]' },
  reservee: { bg: 'rgba(31, 103, 118, 0.08)', border: '#1f6776', text: '#1f6776', dot: '#1f6776', pill: 'bg-[#1f6776]/10 text-[#1f6776]' },
  occupee:  { bg: 'rgba(186, 26, 26, 0.08)',  border: '#ba1a1a', text: '#ba1a1a', dot: '#ba1a1a', pill: 'bg-red-50 text-[#ba1a1a]' },
}

const STATUT_LABELS = { libre: 'Libre', reservee: 'Réservée', occupee: 'Occupée' }

export default function PlanDeSalle() {
  const { role } = useAuth()
  const isAdmin = role === 'admin'
  const [tables, setTables]                       = useState([])
  const [reservations, setReservations]           = useState([])
  const [loading, setLoading]                     = useState(true)
  const [tableSelectionnee, setTableSelectionnee] = useState(null)
  const [enCours, setEnCours]                     = useState(false)
  const [message, setMessage]                     = useState(null)

  const nodeRefs      = useRef({})
  const draggedRef    = useRef(false)
  const dragTotalMove = useRef(0)
  const DRAG_THRESHOLD = 6

  const getNodeRef = (id) => {
    if (!nodeRefs.current[id]) nodeRefs.current[id] = createRef()
    return nodeRefs.current[id]
  }

  const afficherMessage = (type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 4000)
  }

  const charger = async () => {
    setLoading(true)
    try {
      const tablesData = await pb.collection('tables').getFullList({ sort: 'numero', requestKey: null })
      setTables(tablesData)
    } catch (e) {
      console.error('[PlanDeSalle] Erreur fetch tables:', e)
    }
    try {
      const resData = await pb.collection('reservations').getFullList({
        filter: 'statut = "confirmee" || statut = "en_attente"',
        sort: 'date,heure',
        requestKey: null,
      })
      setReservations(resData)
    } catch (e) {
      console.error('[PlanDeSalle] Erreur fetch réservations:', e)
    }
    setLoading(false)
  }

  useEffect(() => { charger() }, [])

  const handleInitialiser = async () => {
    setEnCours(true)
    const result = await initialiserTables()
    if (result.success) { await charger(); afficherMessage('ok', '30 tables créées.') }
    else afficherMessage('info', result.message)
    setEnCours(false)
  }

  const handleReinitialiser = async () => {
    if (!confirm('Réinitialiser toutes les tables ? Les positions personnalisées seront perdues.')) return
    setEnCours(true)
    const result = await reinitialiserTables()
    if (result.success) { setTableSelectionnee(null); await charger(); afficherMessage('ok', 'Tables réinitialisées.') }
    else afficherMessage('erreur', result.message)
    setEnCours(false)
  }

  const handleDragStop = async (table, _e, data) => {
    const wasDragged = draggedRef.current
    draggedRef.current = false
    if (wasDragged) {
      const { width, height } = dimensionsTable(table.capacite)
      const newX = Math.max(0, Math.min(data.x, CANVAS_WIDTH  - width))
      const newY = Math.max(0, Math.min(data.y, CANVAS_HEIGHT - height))
      await sauvegarderPosition(table.id, newX, newY)
      setTables((prev) => prev.map((t) => (t.id === table.id ? { ...t, position_x: newX, position_y: newY } : t)))
    } else {
      setTableSelectionnee((prev) => (prev?.id === table.id ? null : table))
    }
  }

  const handleChangerStatut = async (statut) => {
    if (!tableSelectionnee) return
    const ok = await changerStatutTable(tableSelectionnee.id, statut)
    if (ok) {
      setTables((prev) => prev.map((t) => (t.id === tableSelectionnee.id ? { ...t, statut } : t)))
      setTableSelectionnee((prev) => ({ ...prev, statut }))
      if (statut === 'libre') {
        const res = reservations.find((r) => r.table === tableSelectionnee.id)
        if (res) {
          await pb.collection('reservations').update(res.id, { table: null })
          setReservations((prev) => prev.map((r) => (r.id === res.id ? { ...r, table: '' } : r)))
        }
      }
    }
  }

  const compteurs = STATUTS.reduce((acc, s) => {
    acc[s] = tables.filter((t) => t.statut === s).length
    return acc
  }, {})

  const resServation = tableSelectionnee
    ? reservations.find((r) => r.table === tableSelectionnee.id) || null
    : null

  const selectedStyle = tableSelectionnee ? STYLE[tableSelectionnee.statut] || STYLE.libre : null

  const formatHeure = (h) => (h ? h.slice(0, 5) : '—')
  const formatDate  = (d) => {
    if (!d) return '—'
    const ymd = d.slice(0, 10)
    const parsed = new Date(ymd + 'T12:00:00')
    if (Number.isNaN(parsed.getTime())) return '—'
    return parsed.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
  }

  return (
    <AdminLayout fullHeight>
      {/* ── En-tête plan de salle ── */}
      <header className="flex-shrink-0 bg-white border-b border-black/[0.06] px-5 md:px-8 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#141413]">
              Plan de Salle
            </h2>
            <div className="flex items-center gap-2">
              {STATUTS.map((s) => (
                <span
                  key={s}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase ${STYLE[s].pill}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: STYLE[s].dot }} />
                  {compteurs[s] || 0} {STATUT_LABELS[s]}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {message && (
              <Badge variant={message.type === 'ok' ? 'taupe' : 'linen'}>
                {message.text}
              </Badge>
            )}
            {isAdmin && tables.length === 0 && !loading && (
              <Button type="button" size="sm" onClick={handleInitialiser} disabled={enCours}>
                <Sparkles className="w-3.5 h-3.5" />
                {enCours ? 'Création…' : 'Initialiser'}
              </Button>
            )}
            {isAdmin && tables.length > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={handleReinitialiser} disabled={enCours}>
                <RotateCcw className="w-3.5 h-3.5" />
                Réinitialiser
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* ── Zone principale (relative pour bottom sheet) ── */}
      <div className="flex-grow relative overflow-hidden">
        <div
          className="h-full overflow-auto flex items-start justify-center p-5"
          style={{
            backgroundImage: 'radial-gradient(rgba(20,20,19,0.09) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            backgroundColor: '#faf9f7',
          }}
        >
          {loading ? (
            <p className="text-xs tracking-[0.2em] uppercase text-[#6e6a65] mt-20">
              Chargement du plan…
            </p>
          ) : tables.length === 0 ? (
            <p className="text-xs text-[#6e6a65] mt-20">
              Aucune table. Cliquez sur « Initialiser ».
            </p>
          ) : (
            <div
              className="relative flex-shrink-0 rounded-[28px] bg-white/80 backdrop-blur-sm border border-black/[0.07] shadow-editorial"
              style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
            >
              {/* Zone Lounge */}
              <div className="absolute bottom-4 left-6 w-44 h-12 rounded-2xl bg-[#ecece9]/70 pointer-events-none flex items-center justify-center px-4">
                <span className="font-editorial text-xs italic text-[#6e6a65]">
                  Zone Lounge
                </span>
              </div>

              {/* Terrasse Casbah */}
              <div className="absolute bottom-4 right-6 w-52 h-12 rounded-2xl bg-[#c3af9a]/12 border border-[#c3af9a]/35 pointer-events-none flex items-center justify-center px-4">
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#845325]/65">
                  Terrasse Casbah
                </span>
              </div>

              {/* Tables draggables */}
              {tables.map((table) => {
                const { width, height } = dimensionsTable(table.capacite)
                const s          = STYLE[table.statut] || STYLE.libre
                const isSelected = tableSelectionnee?.id === table.id
                const nodeRef    = getNodeRef(table.id)

                return (
                  <Draggable
                    key={table.id}
                    nodeRef={nodeRef}
                    defaultPosition={{
                      x: Math.max(0, Math.min(table.position_x || 0, CANVAS_WIDTH  - width)),
                      y: Math.max(0, Math.min(table.position_y || 0, CANVAS_HEIGHT - height)),
                    }}
                    bounds="parent"
                    onStart={() => { draggedRef.current = false; dragTotalMove.current = 0 }}
                    onDrag={(_, data) => {
                      dragTotalMove.current += Math.abs(data.deltaX) + Math.abs(data.deltaY)
                      if (dragTotalMove.current > DRAG_THRESHOLD) draggedRef.current = true
                    }}
                    onStop={(e, data) => handleDragStop(table, e, data)}
                  >
                    <div
                      ref={nodeRef}
                      className="absolute cursor-grab active:cursor-grabbing select-none"
                      style={{ width, height }}
                    >
                      <div
                        className="w-full h-full rounded-2xl flex flex-col items-center justify-center gap-0.5 shadow-sm transition-shadow"
                        style={{
                          backgroundColor: s.bg,
                          border:          `1.5px solid ${s.border}`,
                          boxShadow:       isSelected ? `0 0 0 3px ${s.border}33, 0 12px 24px rgba(20,18,16,0.12)` : undefined,
                        }}
                      >
                        <span
                          className="text-[11px] font-bold leading-none"
                          style={{ color: s.text }}
                        >
                          T{table.numero}
                        </span>
                        <span
                          className="text-[9px] font-medium uppercase tracking-tight leading-none"
                          style={{ color: s.text, opacity: 0.7 }}
                        >
                          {table.capacite} pax
                        </span>
                      </div>
                    </div>
                  </Draggable>
                )
              })}
            </div>
          )}
        </div>

        {/* ── Bottom detail sheet arrondi animé ── */}
        <AnimatePresence>
          {tableSelectionnee && selectedStyle && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: EASE_LUXURY }}
              className="absolute bottom-0 left-0 right-0 z-30 px-4 md:px-8 pb-3"
            >
              <div className="max-w-5xl mx-auto rounded-[28px] bg-white/97 backdrop-blur-xl border border-black/[0.08] shadow-[0_-18px_50px_rgba(20,18,16,0.12)] px-7 py-6">
                <div className="flex justify-center mb-3">
                  <div className="w-10 h-1 rounded-full bg-black/10" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Identité table */}
                  <div className="md:col-span-3 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#845325]">
                      Table sélectionnée
                    </p>
                    <div className="flex items-baseline gap-3">
                      <span className="font-editorial text-5xl text-[#141413] leading-none">
                        T{tableSelectionnee.numero}
                      </span>
                      <span className="text-xs text-[#6e6a65] inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {tableSelectionnee.capacite} pers.
                      </span>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${selectedStyle.pill}`}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedStyle.dot }} />
                      {STATUT_LABELS[tableSelectionnee.statut]}
                    </span>
                  </div>

                  {/* Réservation liée */}
                  <div className="md:col-span-5">
                    {resServation ? (
                      <div className="rounded-2xl bg-[#ecece9]/70 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-[#141413]">{resServation.nom}</span>
                          <Badge variant="outline">{resServation.nb_personnes} pers.</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-[#6e6a65]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#845325]" />
                            {formatHeure(resServation.heure)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#845325]" />
                            {formatDate(resServation.date)}
                          </span>
                        </div>
                        {resServation.message && (
                          <p className="text-xs text-[#6e6a65] italic">« {resServation.message} »</p>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-[#faf9f7] border border-dashed border-black/10 p-5 text-center text-xs text-[#6e6a65]">
                        Aucune réservation assignée à cette table
                      </div>
                    )}
                  </div>

                  {/* Actions statut */}
                  <div className="md:col-span-4 flex flex-col gap-2">
                    <div className="grid grid-cols-3 gap-2">
                      {STATUTS.map((s) => {
                        const isActive = tableSelectionnee.statut === s
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleChangerStatut(s)}
                            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-full text-[10px] font-semibold tracking-wider uppercase transition-all cursor-pointer border ${
                              isActive
                                ? 'bg-[#141413] text-white border-[#141413] shadow-sm'
                                : 'bg-white text-[#6e6a65] border-black/10 hover:text-[#141413] hover:border-black/25'
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: isActive ? '#c3af9a' : STYLE[s].dot }} />
                            {STATUT_LABELS[s]}
                          </button>
                        )
                      })}
                    </div>
                    <Button
                      type="button"
                      variant="linen"
                      size="sm"
                      onClick={() => setTableSelectionnee(null)}
                      className="w-full mt-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Fermer
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  )
}

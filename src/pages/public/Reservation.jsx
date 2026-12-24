import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { Calendar, CheckCircle2, Clock, Sparkles, Users } from 'lucide-react'
import { genererCreneaux, verifierCapacite, creerReservation } from '../../lib/reservations'
import { MEDIA } from '../../lib/media'
import PublicLayout from '../../components/layout/PublicLayout'
import PageSEO from '../../components/seo/PageSEO'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { Input, Label, Select, Textarea } from '../../components/ui/input'
import {
  EASE_LUXURY,
  RevealSection,
  StaggerContainer,
  StaggerItem,
  StarburstIcon,
} from '../../components/motion/MotionPrimitives'

const creneaux = genererCreneaux()

export default function Reservation() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const prefill = location.state?.prefill || {}

  const aujourdhui = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    date: prefill.date || '',
    heure: prefill.heure || '',
    nb_personnes: prefill.nb_personnes || 2,
    message: prefill.message || '',
  })
  const [etape, setEtape] = useState('formulaire') // 'formulaire' | 'chargement'
  const [erreur, setErreur] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setEtape('chargement')
    setErreur('')

    const capaciteOk = await verifierCapacite(form.date, form.heure, Number(form.nb_personnes))
    if (!capaciteOk) {
      setErreur(t('reservation.creneau_complet'))
      setEtape('formulaire')
      return
    }

    const result = await creerReservation({
      ...form,
      nb_personnes: Number(form.nb_personnes),
    })

    if (result.success) {
      navigate('/reservation/confirmation', {
        state: {
          nom: form.nom,
          date: form.date,
          heure: form.heure,
          nb_personnes: form.nb_personnes,
        },
      })
    } else {
      setErreur(result.message)
      setEtape('formulaire')
    }
  }

  return (
    <PublicLayout>
      <PageSEO titleKey="seo.resa_title" descKey="seo.resa_desc" path="/reservation" />

      {/* ── Hero sombre arrondi ── */}
      <section className="px-4 md:px-8 pt-2 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE_LUXURY }}
          className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] overflow-hidden bg-[#141210] min-h-[320px] md:min-h-[370px] flex items-center justify-center px-6 py-16 text-center shadow-editorial"
        >
          <img
            src={MEDIA.resaHero}
            alt="Table dressée aux bougies"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#141210]/70 via-[#141210]/55 to-[#141210]/90" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: EASE_LUXURY }}
              className="flex justify-center mb-5"
            >
              <Badge variant="darkGlass">
                <Sparkles className="w-3 h-3 text-[#c3af9a]" />
                {t('reservation.titre')}
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.18, ease: EASE_LUXURY }}
              className="font-editorial text-4xl sm:text-6xl md:text-[4rem] text-white font-light leading-[1.06]"
            >
              {t('reservation.hero_titre')}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.28, ease: EASE_LUXURY }}
              className="text-sm text-white/70 max-w-xl mx-auto mt-4 font-light leading-relaxed"
            >
              {t('reservation.hero_accroche')}
            </motion.p>
          </div>
        </motion.div>
      </section>

      {/* ── Formulaire dans carte flottante arrondie ── */}
      <section className="px-4 md:px-8 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2, ease: EASE_LUXURY }}
          className="max-w-4xl mx-auto rounded-[28px] md:rounded-[34px] bg-white border border-black/[0.07] shadow-editorial p-6 sm:p-10 md:p-14"
        >
          {/* En-tête + badges rassurants */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8 border-b border-black/[0.06]">
            <div className="flex items-center gap-3">
              <StarburstIcon className="w-5 h-5 text-[#c3af9a]" />
              <div>
                <h2 className="font-editorial text-3xl text-[#141413]">
                  {t('reservation.titre')}
                </h2>
                <p className="text-[12.5px] text-[#6e6a65] mt-0.5">
                  {t('reservation.sous_titre')}
                </p>
              </div>
            </div>
            <Badge variant="linen">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#845325]" />
              19:00 — 23:00
            </Badge>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Sélection rapide créneau + date + couverts */}
            <div className="rounded-[24px] bg-[#ecece9]/70 p-5 sm:p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <Label className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#845325]" />
                    {t('reservation.date')}
                  </Label>
                  <Input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                    min={aujourdhui}
                    className="bg-white"
                  />
                </div>

                <div>
                  <Label className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#845325]" />
                    {t('reservation.nb_personnes')}
                  </Label>
                  <Select
                    name="nb_personnes"
                    value={form.nb_personnes}
                    onChange={handleChange}
                    required
                    className="bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} {n > 1 ? t('reservation.personnes') : t('reservation.personne')}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Créneaux horaires cliquables en pilules */}
              <div>
                <Label className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#845325]" />
                  {t('reservation.heure')}
                </Label>
                <div className="flex flex-wrap gap-2">
                  {creneaux.map((c) => {
                    const active = form.heure === c
                    return (
                      <motion.button
                        key={c}
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setForm((prev) => ({ ...prev, heure: c }))}
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#141413] text-white shadow-sm'
                            : 'bg-white text-[#141413]/75 hover:text-[#141413] border border-black/[0.06]'
                        }`}
                      >
                        {c}
                      </motion.button>
                    )
                  })}
                </div>
                {/* Champ caché requis pour validation HTML native si aucun créneau choisi */}
                <input
                  type="text"
                  name="heure_required"
                  value={form.heure}
                  onChange={() => {}}
                  required
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sr-only"
                />
              </div>
            </div>

            {/* Coordonnées de l'invité */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label>{t('reservation.nom')}</Label>
                <Input
                  type="text"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  required
                  placeholder="Karim Benali"
                />
              </div>

              <div>
                <Label>{t('reservation.email')}</Label>
                <Input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="karim@email.com"
                />
              </div>

              <div className="md:col-span-2">
                <Label>{t('reservation.telephone')}</Label>
                <Input
                  type="tel"
                  name="telephone"
                  value={form.telephone}
                  onChange={handleChange}
                  placeholder="+213 (0) ..."
                />
              </div>

              <div className="md:col-span-2">
                <Label>
                  {t('reservation.message')}{' '}
                  <span className="normal-case tracking-normal opacity-60">
                    {t('reservation.message_label')}
                  </span>
                </Label>
                <Textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={3}
                  placeholder={t('reservation.message_placeholder')}
                />
              </div>
            </div>

            {erreur && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl bg-red-50 border border-red-200 px-5 py-3.5 text-sm text-red-700 text-center"
              >
                {erreur}
              </motion.div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-5">
              <p className="text-[12px] text-[#6e6a65]">
                {t('reservation.no_paiement')}
              </p>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
                <Button
                  type="submit"
                  size="lg"
                  disabled={etape === 'chargement'}
                  className="w-full sm:w-auto px-10"
                >
                  {etape === 'chargement' ? t('reservation.chargement') : t('reservation.soumettre')}
                </Button>
              </motion.div>
            </div>
          </form>
        </motion.div>
      </section>

      {/* ── Triptyque d'arches éditoriales ── */}
      <RevealSection className="px-4 md:px-8 pb-24">
        <StaggerContainer className="max-w-[1380px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-7 items-start">
          {[
            { src: MEDIA.resaTriptych1, alt: 'Table dressée aux chandelles', cls: 'md:mt-8' },
            { src: MEDIA.resaTriptych2, alt: 'Dressage gastronomique', cls: '' },
            { src: MEDIA.resaTriptych3, alt: 'Tajine traditionnel algérien', cls: 'md:mt-12' },
          ].map((item) => (
            <StaggerItem key={item.alt} className={item.cls}>
              <div className="aspect-[4/4.6] rounded-t-[999px] rounded-b-[24px] overflow-hidden shadow-editorial bg-[#ecece9]">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </RevealSection>
    </PublicLayout>
  )
}

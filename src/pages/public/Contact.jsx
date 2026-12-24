import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Info,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import pb from '../../lib/pocketbase'
import { MEDIA } from '../../lib/media'
import PageSEO from '../../components/seo/PageSEO'
import RestaurantJsonLD from '../../components/seo/RestaurantJsonLD'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import {
  EASE_LUXURY,
  RevealSection,
  RevealText,
  StaggerContainer,
  StaggerItem,
  StarburstIcon,
} from '../../components/motion/MotionPrimitives'

const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const JOURS_LABELS = {
  lundi: 'Lun',
  mardi: 'Mar',
  mercredi: 'Mer',
  jeudi: 'Jeu',
  vendredi: 'Ven',
  samedi: 'Sam',
  dimanche: 'Dim',
}

function formaterHoraires(horaires) {
  if (!horaires) return null
  const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
  return JOURS.map((jour) => {
    const h = horaires[jour]
    if (!h) return null
    const label = JOURS_LABELS[jour]
    if (!h.ouvert) return { jour: label, detail: 'Fermé', ferme: true }
    const parts = [h.midi, h.soir].filter(Boolean).join(' / ')
    return { jour: label, detail: parts || '—', ferme: false }
  }).filter(Boolean)
}

export default function Contact() {
  const { t } = useTranslation()
  const [info, setInfo] = useState(null)

  useEffect(() => {
    let active = true
    const charger = async () => {
      try {
        const records = await pb.collection('site_config').getFullList({
          filter: 'cle = "contact"',
          requestKey: null,
        })
        if (!active || records.length === 0) return
        const data = typeof records[0].valeur === 'string'
          ? JSON.parse(records[0].valeur)
          : records[0].valeur
        setInfo(data)
      } catch {
        // Fallback i18n silencieux
      }
    }
    charger()
    return () => { active = false }
  }, [])

  const horairesLignes = info?.horaires ? formaterHoraires(info.horaires) : null

  return (
    <PublicLayout>
      <PageSEO titleKey="seo.contact_title" descKey="seo.contact_desc" path="/contact" />
      <RestaurantJsonLD />

      {/* ── Hero sombre arrondi ── */}
      <section className="px-4 md:px-8 pt-2 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE_LUXURY }}
          className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] overflow-hidden bg-[#141210] min-h-[340px] md:min-h-[410px] flex items-center justify-center px-6 py-16 text-center shadow-editorial"
        >
          <img
            src={MEDIA.contactHero}
            alt="Architecture d'Alger"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#141210]/70 via-[#141210]/55 to-[#141210]/90" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: EASE_LUXURY }}
              className="flex justify-center mb-5"
            >
              <Badge variant="darkGlass">
                <MapPin className="w-3 h-3 text-[#c3af9a]" />
                {t('contact.label')}
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.18, ease: EASE_LUXURY }}
              className="font-editorial text-5xl sm:text-6xl md:text-7xl text-white font-light leading-[1.04]"
            >
              {t('contact.titre_normal')}{' '}
              <em className="italic font-normal text-[#c3af9a]">{t('contact.titre_italique')}</em>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.28, ease: EASE_LUXURY }}
              className="text-sm text-white/70 mt-4 font-light"
            >
              {t('contact.accroche')}
            </motion.p>
          </div>
        </motion.div>
      </section>

      {/* ── Coordonnées & Ambiance architecturale ── */}
      <section className="px-4 md:px-8 pb-20">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

          {/* Colonne gauche — Cartes infos pratiques (données live PocketBase) */}
          <StaggerContainer className="lg:col-span-6 space-y-5">
            {/* Adresse */}
            <StaggerItem>
              <div className="rounded-[24px] bg-[#ecece9] p-7 sm:p-8 space-y-3">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#845325]">
                  <MapPin className="w-4 h-4" />
                  {t('contact.adresse_label')}
                </div>
                <p className="font-editorial text-3xl text-[#141413] leading-snug">
                  {info?.adresse || t('contact.adresse')}
                  <br />
                  {info?.ville || t('contact.adresse_ville')}
                </p>
                {!info?.adresse && (
                  <p className="text-xs text-[#6e6a65] italic">{t('contact.adresse_info')}</p>
                )}
              </div>
            </StaggerItem>

            {/* Horaires */}
            <StaggerItem>
              <div className="rounded-[24px] bg-[#faf9f7] border border-black/[0.06] p-7 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#845325]">
                  <Clock className="w-4 h-4" />
                  {t('contact.horaires_label')}
                </div>

                {horairesLignes ? (
                  <div className="space-y-2">
                    {horairesLignes.map(({ jour, detail, ferme }) => (
                      <div
                        key={jour}
                        className="flex items-center justify-between text-sm py-1.5 border-b border-black/[0.05] last:border-0"
                      >
                        <span className={`font-medium uppercase text-xs tracking-wider ${ferme ? 'text-[#6e6a65]/50' : 'text-[#6e6a65]'}`}>
                          {jour}
                        </span>
                        <span className={ferme ? 'text-[#6e6a65]/50 italic' : 'text-[#141413] font-medium'}>
                          {detail}
                        </span>
                      </div>
                    ))}
                    {info?.note_fermeture && (
                      <p className="text-xs text-[#845325] italic pt-2">{info.note_fermeture}</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="font-editorial text-2xl sm:text-3xl text-[#141413]">
                      {t('contact.horaires_jours')} {t('contact.horaires_detail')}
                    </p>
                    <p className="text-sm text-[#6e6a65] italic mt-1">
                      {t('contact.horaires_ferme')}
                    </p>
                  </div>
                )}
              </div>
            </StaggerItem>

            {/* Téléphone / Email / WhatsApp si renseignés dans PocketBase */}
            {info && (info.telephone || info.whatsapp || info.email_contact) && (
              <StaggerItem>
                <div className="rounded-[24px] bg-[#faf9f7] border border-black/[0.06] p-7 sm:p-8 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#845325]">
                    <Phone className="w-4 h-4" />
                    Contact direct
                  </div>
                  <div className="space-y-2 text-sm text-[#141413]">
                    {info.telephone && (
                      <p className="font-medium text-base">{info.telephone}</p>
                    )}
                    {info.whatsapp && info.whatsapp !== info.telephone && (
                      <p className="text-[#6e6a65]">WhatsApp : {info.whatsapp}</p>
                    )}
                    {info.email_contact && (
                      <p className="flex items-center gap-2 text-[#6e6a65]">
                        <Mail className="w-3.5 h-3.5" />
                        {info.email_contact}
                      </p>
                    )}
                  </div>
                </div>
              </StaggerItem>
            )}

            {/* Infos pratiques si renseignées */}
            {info && (info.dress_code || info.parking || info.moyens_paiement) && (
              <StaggerItem>
                <div className="rounded-[24px] bg-[#faf9f7] border border-black/[0.06] p-7 sm:p-8 space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#845325]">
                    <Info className="w-4 h-4" />
                    Informations pratiques
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-1">
                    {info.dress_code && (
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#6e6a65] block">Dress code</span>
                        <span className="text-[#141413] font-medium">{info.dress_code}</span>
                      </div>
                    )}
                    {info.parking && (
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#6e6a65] block">Parking</span>
                        <span className="text-[#141413] font-medium">{info.parking}</span>
                      </div>
                    )}
                    {info.moyens_paiement && (
                      <div className="sm:col-span-2">
                        <span className="text-[10px] uppercase tracking-wider text-[#6e6a65] block">Paiement</span>
                        <span className="text-[#141413] font-medium">{info.moyens_paiement}</span>
                      </div>
                    )}
                  </div>
                </div>
              </StaggerItem>
            )}

            {/* Réseaux + CTA */}
            <StaggerItem>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="lg">
                  <Link to="/reservation">
                    {t('contact.resa_btn')}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </Button>
                {info?.instagram && (
                  <Button asChild variant="outline" size="lg">
                    <a href={info.instagram} target="_blank" rel="noopener noreferrer">
                      <InstagramIcon className="w-4 h-4" />
                      Instagram
                    </a>
                  </Button>
                )}
                {info?.facebook && (
                  <Button asChild variant="outline" size="lg">
                    <a href={info.facebook} target="_blank" rel="noopener noreferrer">
                      Facebook
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </Button>
                )}
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Colonne droite — Arche architecturale + Esprit du lieu */}
          <div className="lg:col-span-6 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: EASE_LUXURY }}
              className="aspect-[4/4.3] rounded-t-[999px] rounded-b-[26px] overflow-hidden shadow-arch bg-[#ecece9]"
            >
              <img
                src={MEDIA.contactArchi}
                alt="Façade et arches algéroises"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>

            <RevealText className="space-y-4 px-1">
              <div className="flex items-center gap-2.5">
                <StarburstIcon className="w-4 h-4 text-[#c3af9a]" />
                <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#845325]">
                  Sidi M'Hamed · Alger
                </span>
              </div>
              <h2 className="font-editorial text-4xl text-[#141413]">
                {t('contact.lieu_titre')}
              </h2>
              <p className="text-[14.5px] text-[#6e6a65] leading-relaxed font-light">
                {t('contact.lieu_p1')}
              </p>
              <p className="font-editorial italic text-xl text-[#141413]/75">
                {t('contact.lieu_p2')}
              </p>
            </RevealText>
          </div>
        </div>
      </section>

      {/* ── Carte localisation arrondie ── */}
      <RevealSection className="px-4 md:px-8 pb-24">
        <div className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] overflow-hidden bg-[#141210] min-h-[340px] flex items-center justify-center shadow-editorial group">
          <img
            src={MEDIA.contactCourtyard}
            alt="Quartier d'Alger"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-50 transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-[#141210]/45 to-[#141210]/40" />

          <div className="relative z-10 text-center px-6 py-12 space-y-5 max-w-lg">
            <Badge variant="darkGlass">
              <MapPin className="w-3.5 h-3.5 text-[#c3af9a]" />
              {t('contact.map_label')}
            </Badge>
            <h3 className="font-editorial text-3xl sm:text-4xl text-white font-light">
              {info?.adresse || t('contact.adresse')} {info?.ville || t('contact.adresse_ville')}
            </h3>
            {info?.google_maps_url ? (
              <Button asChild variant="light" size="lg">
                <a href={info.google_maps_url} target="_blank" rel="noopener noreferrer">
                  Ouvrir dans Google Maps
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </Button>
            ) : (
              <Button asChild variant="light" size="lg">
                <Link to="/reservation">
                  {t('contact.resa_btn')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </RevealSection>
    </PublicLayout>
  )
}

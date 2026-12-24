import { useLocation, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { ArrowRight, Calendar, Clock, MapPin, Users } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import { MEDIA } from '../../lib/media'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { EASE_LUXURY, RevealSection } from '../../components/motion/MotionPrimitives'

function formaterDate(dateStr, locale = 'fr-FR') {
  if (!dateStr) return dateStr
  return new Date(dateStr + 'T12:00:00').toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function ReservationConfirmation() {
  const { t, i18n } = useTranslation()
  const { state } = useLocation()

  if (!state) {
    return (
      <PublicLayout>
        <div className="min-h-[70vh] flex items-center justify-center px-6">
          <div className="text-center space-y-6">
            <p className="text-[#6e6a65]">{t('confirmation.introuvable')}</p>
            <Button asChild>
              <Link to="/reservation">
                {t('confirmation.lien')}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>
      </PublicLayout>
    )
  }

  const { nom, date, heure, nb_personnes } = state
  const locale = i18n.language === 'ar' ? 'ar-DZ' : i18n.language === 'en' ? 'en-GB' : 'fr-FR'
  const dateFormatee = formaterDate(date, locale)

  return (
    <PublicLayout>
      <section className="px-4 md:px-8 pt-10 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE_LUXURY }}
          className="max-w-2xl mx-auto text-center space-y-8"
        >
          {/* Emblème animé */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.1, type: 'spring', stiffness: 220, damping: 20 }}
            className="w-20 h-20 rounded-full bg-[#ecece9] flex items-center justify-center mx-auto"
          >
            <Clock className="w-8 h-8 text-[#845325]" strokeWidth={1.4} />
          </motion.div>

          <div className="space-y-3">
            <Badge variant="taupe">
              <span className="w-2 h-2 rounded-full bg-[#845325] animate-pulse" />
              {t('confirmation.statut_valeur')}
            </Badge>
            <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#141413] font-normal">
              {t('confirmation.titre')}
            </h1>
            <p className="text-sm text-[#6e6a65] max-w-md mx-auto leading-relaxed">
              {t('confirmation.sous_titre')}
            </p>
          </div>

          {/* Carte récapitulative lin doux */}
          <div className="rounded-[28px] bg-[#ecece9] p-8 sm:p-10 text-start space-y-6">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#845325] pb-4 border-b border-black/[0.08]">
              {t('confirmation.details_label')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#6e6a65] mb-1">
                  {t('confirmation.invite_label')}
                </p>
                <p className="font-editorial text-2xl text-[#141413]">{nom}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#6e6a65] mb-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#845325]" />
                  {t('confirmation.date_label')}
                </p>
                <p className="font-editorial text-2xl text-[#141413]">{dateFormatee}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#6e6a65] mb-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#845325]" />
                  {t('confirmation.heure_label')}
                </p>
                <p className="font-editorial text-2xl text-[#141413]">{heure}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#6e6a65] mb-1 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#845325]" />
                  {t('confirmation.couverts_label')}
                </p>
                <p className="font-editorial text-2xl text-[#141413]">
                  {nb_personnes} {nb_personnes > 1 ? t('reservation.personnes') : t('reservation.personne')}
                </p>
              </div>
            </div>

            <p className="text-[12px] text-[#6e6a65] pt-4 border-t border-black/[0.08]">
              {t('confirmation.statut_info')}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild>
              <Link to="/menu">
                {t('home.cta_carte')}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/reservation">{t('confirmation.nouvelle')}</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Bannière préparation de visite */}
      <RevealSection className="px-4 md:px-8 pb-24">
        <div className="max-w-[1380px] mx-auto rounded-[28px] overflow-hidden bg-[#141210] text-white grid grid-cols-1 md:grid-cols-12 shadow-editorial">
          <div className="md:col-span-7 min-h-[260px] md:min-h-[340px]">
            <img
              src={MEDIA.confirmationRoom}
              alt="Salle du restaurant"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-5 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <h2 className="font-editorial text-3xl text-white">
              {t('confirmation.preparer_titre')}
            </h2>
            <p className="text-sm text-white/70 leading-relaxed font-light">
              {t('confirmation.preparer_texte')}
            </p>
            <div className="flex items-center gap-2.5 text-xs tracking-[0.14em] uppercase text-[#c3af9a] pt-2">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>
                {t('contact.adresse')} {t('contact.adresse_ville')}
              </span>
            </div>
          </div>
        </div>
      </RevealSection>
    </PublicLayout>
  )
}

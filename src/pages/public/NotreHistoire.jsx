import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import PageSEO from '../../components/seo/PageSEO'
import { usePageContenu } from '../../hooks/usePageContenu'
import { MEDIA } from '../../lib/media'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import {
  EASE_LUXURY,
  FloatingOrb,
  RevealSection,
  RevealText,
  ScrollCurveRibbon,
  StaggerContainer,
  StaggerItem,
  StarburstIcon,
} from '../../components/motion/MotionPrimitives'

// Équipe par défaut (affichée si aucun membre n'est renseigné dans l'admin PocketBase)
const TEAM_FALLBACK = [
  {
    img: MEDIA.chef1,
    nom: 'Yasmine Amara',
    role: 'Chef de Cuisine',
    bio: 'Inspirée par les recettes de sa grand-mère kabyle, Yasmine réinterprète les classiques avec une rigueur géométrique.',
  },
  {
    img: MEDIA.chef2,
    nom: 'Malik Benali',
    role: "Maître d'Hôtel",
    bio: "L'art de l'accueil est sa seconde nature. Malik orchestre le service comme une chorégraphie silencieuse.",
  },
  {
    img: MEDIA.chef3,
    nom: 'Samy Khelil',
    role: 'Chef Pâtissier',
    bio: 'Architecte du sucré, Samy transforme les dattes et le miel en de véritables sculptures éphémères.',
  },
]

const TEAM_PHOTOS = [MEDIA.chef1, MEDIA.chef2, MEDIA.chef3]

export default function NotreHistoire() {
  const { t } = useTranslation()
  const hist = usePageContenu('histoire')

  // Valeur PocketBase si définie dans admin/contenu, sinon i18n
  const v = (pbKey, i18nSuffix) =>
    hist !== null && hist[pbKey] ? hist[pbKey] : t('histoire.' + i18nSuffix)

  const membres = hist !== null && hist.membres?.length > 0
    ? hist.membres
    : TEAM_FALLBACK

  return (
    <PublicLayout>
      <PageSEO titleKey="seo.histoire_title" descKey="seo.histoire_desc" path="/notre-histoire" />

      {/* ── Hero sombre arrondi ── */}
      <section className="px-4 md:px-8 pt-2 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE_LUXURY }}
          className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] overflow-hidden bg-[#141210] min-h-[380px] md:min-h-[460px] flex items-center justify-center px-6 py-20 text-center shadow-editorial"
        >
          <img
            src={MEDIA.histoireHero}
            alt="Architecture traditionnelle d'Alger"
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
                <StarburstIcon className="w-3 h-3 text-[#c3af9a]" />
                {v('hero_label', 'heritage_label')}
              </Badge>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.18, ease: EASE_LUXURY }}
              className="font-editorial text-5xl sm:text-7xl md:text-[5rem] text-white font-light leading-[1.03]"
            >
              {v('hero_titre', 'titre')}
            </motion.h1>
          </div>
        </motion.div>
      </section>

      {/* ── Récit éditorial & Arches avec ligne SVG ── */}
      <section className="relative py-12 md:py-20 overflow-hidden">
        <ScrollCurveRibbon className="hidden md:block absolute inset-x-0 top-64 h-[480px] z-0 rtl:-scale-x-100" />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 md:px-8 space-y-24">
          {/* Citation + 2 paragraphes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <RevealText className="lg:col-span-6">
              <p className="font-editorial text-3xl sm:text-4xl md:text-[2.75rem] leading-[1.18] text-[#141413] font-normal">
                {v('intro_citation', 'intro_citation')}
              </p>
            </RevealText>

            <RevealText delay={0.14} className="lg:col-start-8 lg:col-span-5 space-y-6 text-[15px] leading-relaxed text-[#6e6a65] font-light">
              <p>{v('intro_p1', 'intro_p1')}</p>
              <p>{v('intro_p2', 'intro_p2')}</p>
            </RevealText>
          </div>

          {/* 2 grandes arches photographiques décalées */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: EASE_LUXURY }}
              className="aspect-[4/4.6] rounded-t-[999px] rounded-b-[26px] overflow-hidden shadow-arch bg-[#ecece9]"
            >
              <img
                src={MEDIA.histoireInterior}
                alt="Intérieur Algiers Gastronomy"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, delay: 0.16, ease: EASE_LUXURY }}
              className="aspect-[4/4.6] rounded-t-[999px] rounded-b-[26px] overflow-hidden shadow-arch bg-[#ecece9] md:mt-20"
            >
              <img
                src={MEDIA.histoireChefHands}
                alt="Gestes du chef en cuisine"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>
          </div>

          {/* L'Essence de la Modernité */}
          <RevealSection className="max-w-3xl mx-auto text-center space-y-6 pt-6">
            <StarburstIcon spin className="w-5 h-5 text-[#c3af9a] mx-auto" />
            <h2 className="font-editorial text-4xl sm:text-5xl text-[#141413]">
              {v('modernite_titre', 'modernite_titre')}
            </h2>
            <div className="space-y-5 text-[15px] text-[#6e6a65] leading-relaxed font-light">
              <p>{v('modernite_p1', 'modernite_p1')}</p>
              <p>{v('modernite_p2', 'modernite_p2')}</p>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── L'Équipe (pilote PocketBase + carte lin doux arrondie) ── */}
      <RevealSection className="py-12 md:py-20 px-4 md:px-8">
        <div className="max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] bg-[#ecece9] px-6 sm:px-12 md:px-16 py-16 md:py-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-16">
            <div className="space-y-3">
              <Badge variant="outline">{v('collectif_label', 'collectif_label')}</Badge>
              <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl text-[#141413]">
                {v('collectif_titre', 'collectif_titre')}
              </h2>
            </div>
            <p className="text-[13.5px] text-[#6e6a65] leading-relaxed max-w-md">
              {v('collectif_desc', 'collectif_desc')}
            </p>
          </div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {membres.map((membre, i) => {
              const photo = membre.img || TEAM_PHOTOS[i % TEAM_PHOTOS.length]
              return (
                <StaggerItem key={membre.nom || i}>
                  <motion.div
                    whileHover={{ y: -6 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="rounded-[24px] bg-white p-6 shadow-[0_12px_32px_rgba(20,18,16,0.05)] h-full flex flex-col"
                  >
                    <div className="aspect-[4/4.2] rounded-t-[999px] rounded-b-[18px] overflow-hidden bg-[#ecece9] mb-6">
                      {photo ? (
                        <img
                          src={photo}
                          alt={membre.nom}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="font-editorial text-5xl text-[#6e6a65]">
                            {membre.nom?.[0]?.toUpperCase() ?? ''}
                          </span>
                        </div>
                      )}
                    </div>
                    <h3 className="font-editorial text-2xl text-[#141413]">
                      {membre.nom}
                    </h3>
                    <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#845325] mt-1">
                      {membre.role}
                    </p>
                    <p className="text-[13.5px] text-[#6e6a65] leading-relaxed mt-3 font-light">
                      {membre.bio}
                    </p>
                  </motion.div>
                </StaggerItem>
              )
            })}
          </StaggerContainer>
        </div>
      </RevealSection>

      {/* ── Bannière CTA sombre avec orbes flottants ── */}
      <RevealSection className="pt-4 pb-24 px-4 md:px-8">
        <div className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] bg-[#141210] text-white overflow-hidden px-8 sm:px-14 py-16 md:py-20 shadow-editorial">
          <div className="relative z-10 max-w-xl space-y-6">
            <h2 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-light leading-[1.08]">
              {v('cta_titre', 'cta_titre')}
            </h2>
            <p className="text-sm text-white/65 leading-relaxed font-light max-w-md">
              {v('cta_desc', 'cta_desc')}
            </p>
            <div className="pt-2">
              <Button asChild variant="light" size="lg">
                <Link to="/reservation">
                  {v('cta_btn', 'cta_btn')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="hidden lg:block absolute inset-y-0 end-0 w-[44%] pointer-events-none">
            <FloatingOrb src={MEDIA.orbs[0].src} alt={MEDIA.orbs[0].alt} sizeClass="w-28 h-28" positionClass="top-6 end-[22%]" floatY={8} duration={6} />
            <FloatingOrb src={MEDIA.orbs[3].src} alt={MEDIA.orbs[3].alt} sizeClass="w-20 h-20" positionClass="top-[45%] end-[8%]" floatY={10} duration={5.5} delay={0.15} />
            <FloatingOrb src={MEDIA.orbs[5].src} alt={MEDIA.orbs[5].alt} sizeClass="w-24 h-24" positionClass="bottom-5 end-[34%]" floatY={7} duration={6.4} delay={0.25} />
          </div>
        </div>
      </RevealSection>
    </PublicLayout>
  )
}

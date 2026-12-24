import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import PageSEO from '../../components/seo/PageSEO'
import RestaurantJsonLD from '../../components/seo/RestaurantJsonLD'
import pb from '../../lib/pocketbase'
import { genererCreneaux } from '../../lib/reservations'
import { MEDIA, getCategoryImage } from '../../lib/media'
import { Button } from '../../components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select'
import { DatePicker } from '../../components/ui/date-picker'
import { TimePicker } from '../../components/ui/time-picker'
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

const CRENEAUX = genererCreneaux()

const InstagramIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const FALLBACK_CATEGORIES = [
  { id: 'entrees', nom: 'Entrées', count: 5, image: MEDIA.catEntrees },
  { id: 'signatures', nom: 'Plats Signatures', count: 5, image: MEDIA.catSignatures },
  { id: 'couscous', nom: 'Couscous & Tajines', count: 4, image: MEDIA.catCouscous },
  { id: 'desserts', nom: 'Desserts', count: 4, image: MEDIA.catDesserts },
  { id: 'thes', nom: 'Thés & Élixirs', count: 4, image: MEDIA.catThes },
]

// Disposition organique de la constellation d'orbes (propriétés logiques end-* pour miroir automatique en RTL)
const ORB_LAYOUT = [
  { sizeClass: 'w-24 h-24 md:w-28 md:h-28', positionClass: 'top-3 end-[18%]', floatY: 8, duration: 5.8, delay: 0.05 },
  { sizeClass: 'w-12 h-12 md:w-14 md:h-14', positionClass: 'top-[32%] end-[6%]', floatY: 6, duration: 4.8, delay: 0.2 },
  { sizeClass: 'w-24 h-24 md:w-28 md:h-28', positionClass: 'top-[40%] end-[36%]', floatY: 11, duration: 6.6, delay: 0.12 },
  { sizeClass: 'w-14 h-14 md:w-16 md:h-16', positionClass: 'top-[44%] end-[21%]', floatY: 7, duration: 5.4, delay: 0.3 },
  { sizeClass: 'w-20 h-20 md:w-24 md:h-24', positionClass: 'bottom-[8%] end-[2%]', floatY: 9, duration: 6.2, delay: 0.18 },
  { sizeClass: 'w-16 h-16 md:w-20 md:h-20', positionClass: 'bottom-[4%] end-[24%]', floatY: 8, duration: 5.2, delay: 0.25 },
  { sizeClass: 'w-28 h-28 md:w-32 md:h-32', positionClass: '-bottom-10 end-[38%]', floatY: 6, duration: 7.0, delay: 0.1 },
  { sizeClass: 'w-11 h-11 md:w-12 md:h-12', positionClass: 'bottom-[14%] end-[56%]', floatY: 7, duration: 4.9, delay: 0.35 },
]

function getDefaultDate() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

export default function Home() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()

  // Barre de réservation rapide (Hero)
  const [experience, setExperience] = useState('diner')
  const [date, setDate] = useState(getDefaultDate)
  const [heure, setHeure] = useState('20:00')
  const [couverts, setCouverts] = useState(2)
  const today = new Date().toISOString().split('T')[0]

  // Catégories live depuis PocketBase
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)

  // Newsletter interactive ("Restez informé")
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterSent, setNewsletterSent] = useState(false)

  // Scroll horizontal catégories & parallaxe Hero
  const catRailRef = useRef(null)
  const heroRef = useRef(null)
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroBgY = useTransform(heroProgress, [0, 1], ['0%', '18%'])
  const heroBgScale = useTransform(heroProgress, [0, 1], [1.04, 1.16])

  useEffect(() => {
    let active = true
    const loadMenuSummary = async () => {
      try {
        const [cats, items] = await Promise.all([
          pb.collection('menu_categories').getFullList({ sort: 'ordre', requestKey: null }),
          pb.collection('menu_items').getFullList({
            filter: 'disponible = true',
            requestKey: null,
          }),
        ])
        if (!active || cats.length === 0) return
        const enriched = cats.map((cat, idx) => ({
          id: cat.id,
          nom: cat.nom,
          count: items.filter((item) => item.categorie === cat.id).length,
          image: getCategoryImage(cat.nom, idx),
        }))
        setCategories(enriched)
      } catch {
        // Fallback conservé silencieusement
      }
    }
    loadMenuSummary()
    return () => { active = false }
  }, [])

  const handleQuickReserve = (e) => {
    e.preventDefault()
    const expLabels = {
      diner: t('home.bar_exp_diner'),
      degustation: t('home.bar_exp_degustation'),
      privee: t('home.bar_exp_privee'),
    }
    navigate('/reservation', {
      state: {
        prefill: {
          date,
          heure,
          nb_personnes: couverts,
          message: expLabels[experience] ? `${expLabels[experience]} — ` : '',
        },
      },
    })
  }

  const scrollCategories = (dir) => {
    if (!catRailRef.current) return
    const isRtl = i18n.language.startsWith('ar')
    catRailRef.current.scrollBy({ left: (isRtl ? -dir : dir) * 320, behavior: 'smooth' })
  }

  const handleNewsletterSubmit = (e) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return
    setNewsletterSent(true)
    setNewsletterEmail('')
  }

  const arches = [
    {
      title: t('home.arch1_title'),
      sub: t('home.arch1_sub'),
      img: MEDIA.archCasbah,
      to: '/menu',
      offsetClass: 'md:mt-14',
      delay: 0.05,
    },
    {
      title: t('home.arch2_title'),
      sub: t('home.arch2_sub'),
      img: MEDIA.archTerroir,
      to: '/menu',
      offsetClass: 'md:-mt-4',
      delay: 0.16,
    },
    {
      title: t('home.arch3_title'),
      sub: t('home.arch3_sub'),
      img: MEDIA.archRiad,
      to: '/notre-histoire',
      offsetClass: 'md:mt-20',
      delay: 0.27,
    },
  ]

  const journalCards = [
    {
      img: MEDIA.storyKitchen,
      title: t('home.journal1_title'),
      to: '/notre-histoire',
    },
    {
      img: MEDIA.storySpices,
      title: t('home.journal2_title'),
      to: '/menu',
    },
    {
      img: MEDIA.storyAmbiance,
      title: t('home.journal3_title'),
      to: '/contact',
    },
  ]

  return (
    <PublicLayout>
      <PageSEO titleKey="seo.home_title" descKey="seo.home_desc" path="/" />
      <RestaurantJsonLD />

      {/* ══════════════════════════════════════════════════════════════
          1. HERO — Carte sombre arrondie + barre de réservation flottante
         ══════════════════════════════════════════════════════════════ */}
      <section ref={heroRef} className="px-4 md:px-8 pt-2 pb-16 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE_LUXURY }}
          className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] overflow-hidden bg-[#141210] min-h-[540px] md:min-h-[600px] flex flex-col items-center justify-center px-5 sm:px-10 py-16 md:py-20 shadow-editorial"
        >
          {/* Photographie gastronomique avec parallaxe au scroll */}
          <motion.img
            src={MEDIA.heroDining}
            alt="Salle gastronomique Algiers Gastronomy"
            style={{ y: heroBgY, scale: heroBgScale }}
            className="absolute inset-0 w-full h-full object-cover opacity-55 will-change-transform"
          />
          {/* Voile atmosphérique espresso chaud */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#141210]/70 via-[#1b1510]/50 to-[#141210]/90" />

          {/* Contenu centré */}
          <div className="relative z-10 w-full max-w-4xl mx-auto text-center">
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15, ease: EASE_LUXURY }}
              className="font-editorial text-4xl sm:text-5xl md:text-[4.25rem] text-white font-light leading-[1.08] tracking-[-0.02em] mb-10 md:mb-12"
            >
              <span className="block">{t('home.hero_line1')}</span>
              <span className="block mt-1">
                {t('home.hero_pre')}{' '}
                <em className="italic font-normal text-[#c3af9a]">{t('home.hero_italic1')}</em>{' '}
                {t('home.hero_mid')}{' '}
                <em className="italic font-normal text-[#c3af9a]">{t('home.hero_italic2')}</em>
              </span>
            </motion.h1>

            {/* Barre de réservation rapide flottante — 100 % composants Shadcn */}
            <motion.form
              onSubmit={handleQuickReserve}
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.32, ease: EASE_LUXURY }}
              className="w-full max-w-[920px] mx-auto bg-white text-[#141413] rounded-[28px] md:rounded-full p-3 md:p-2.5 shadow-pill"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.35fr_1.05fr_0.85fr_0.95fr_auto] items-center gap-2 md:gap-0">

                {/* Segment 1 — Expérience (Shadcn Select) */}
                <div className="flex flex-col text-start px-4 md:px-6 py-2 rounded-2xl md:rounded-full hover:bg-[#faf9f7] transition-colors md:border-e md:border-black/[0.08]">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] uppercase text-[#6e6a65] mb-0.5">
                    <Sparkles className="w-3 h-3 text-[#c3af9a]" />
                    {t('home.bar_experience_label')}
                  </span>
                  <Select value={experience} onValueChange={setExperience}>
                    <SelectTrigger bare aria-label={t('home.bar_experience_label')}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="diner">{t('home.bar_exp_diner')}</SelectItem>
                      <SelectItem value="degustation">{t('home.bar_exp_degustation')}</SelectItem>
                      <SelectItem value="privee">{t('home.bar_exp_privee')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Segment 2 — Date (Shadcn Popover + Calendar DatePicker) */}
                <div className="flex flex-col text-start px-4 md:px-5 py-2 rounded-2xl md:rounded-full hover:bg-[#faf9f7] transition-colors md:border-e md:border-black/[0.08]">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] uppercase text-[#6e6a65] mb-0.5">
                    <Calendar className="w-3 h-3 text-[#c3af9a]" />
                    {t('home.bar_date_label')}
                  </span>
                  <DatePicker
                    bare
                    value={date}
                    onChange={setDate}
                    minDate={today}
                    lang={i18n.language}
                    align="center"
                  />
                </div>

                {/* Segment 3 — Service / Heure (Shadcn TimePicker) */}
                <div className="flex flex-col text-start px-4 md:px-5 py-2 rounded-2xl md:rounded-full hover:bg-[#faf9f7] transition-colors md:border-e md:border-black/[0.08]">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] uppercase text-[#6e6a65] mb-0.5">
                    <Clock className="w-3 h-3 text-[#c3af9a]" />
                    {t('home.bar_heure_label')}
                  </span>
                  <TimePicker
                    bare
                    value={heure}
                    onChange={setHeure}
                    slots={CRENEAUX}
                  />
                </div>

                {/* Segment 4 — Couverts (Shadcn Select) */}
                <div className="flex flex-col text-start px-4 md:px-5 py-2 rounded-2xl md:rounded-full hover:bg-[#faf9f7] transition-colors">
                  <span className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.12em] uppercase text-[#6e6a65] mb-0.5">
                    <Users className="w-3 h-3 text-[#c3af9a]" />
                    {t('home.bar_guests_label')}
                  </span>
                  <Select
                    value={String(couverts)}
                    onValueChange={(val) => setCouverts(Number(val))}
                  >
                    <SelectTrigger bare aria-label={t('home.bar_guests_label')}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <SelectItem key={n} value={String(n)}>
                          {n} {n > 1 ? t('reservation.personnes') : t('reservation.personne')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Bouton circulaire noir */}
                <div className="sm:col-span-2 md:col-span-1 flex justify-end md:ps-2">
                  <motion.button
                    type="submit"
                    aria-label={t('home.bar_search_aria')}
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    className="w-full md:w-12 h-12 rounded-full bg-[#141413] text-white flex items-center justify-center gap-2 hover:bg-[#2c2a27] transition-colors shadow-md cursor-pointer"
                  >
                    <span className="md:hidden text-[11px] font-medium tracking-[0.16em] uppercase">
                      {t('nav.reserver')}
                    </span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.8} />
                  </motion.button>
                </div>
              </div>
            </motion.form>

            {/* Repères discrets sous la barre */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] tracking-[0.14em] uppercase text-white/55"
            >
              <span>30 {t('home.tables')}</span>
              <span className="w-1 h-1 rounded-full bg-[#c3af9a]/60" />
              <span>100% {t('home.maison')}</span>
              <span className="w-1 h-1 rounded-full bg-[#c3af9a]/60" />
              <span>{t('home.localisation')}</span>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          2. ARCHES DÉCALÉES — "Découvrir nos terroirs" + ligne SVG au scroll
         ══════════════════════════════════════════════════════════════ */}
      <section className="relative py-14 md:py-24 overflow-hidden">
        {/* Ligne courbe organique animée au scroll */}
        <ScrollCurveRibbon className="hidden md:block absolute inset-x-0 top-24 h-[480px] z-0 rtl:-scale-x-100" />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 md:px-8">
          {/* En-tête asymétrique */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-14 md:mb-10">
            <RevealText as="h2" className="font-editorial text-4xl sm:text-5xl md:text-[3.5rem] text-[#141413] font-normal leading-[1.05]">
              <span className="block">{t('home.arches_title_1')}</span>
              <span className="block">{t('home.arches_title_2')}</span>
            </RevealText>

            <RevealText delay={0.12} className="flex items-start gap-3 max-w-xs md:pt-2">
              <StarburstIcon spin className="w-4 h-4 text-[#c3af9a] mt-1 shrink-0" />
              <p className="text-[12.5px] leading-relaxed text-[#6e6a65]">
                {t('home.arches_intro')}
              </p>
            </RevealText>
          </div>

          {/* 3 Cartes en Arches Mauresques décalées */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 items-start">
            {arches.map((arch) => (
              <motion.div
                key={arch.title}
                initial={{ opacity: 0, y: 44 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, delay: arch.delay, ease: EASE_LUXURY }}
                className={arch.offsetClass}
              >
                <Link to={arch.to} className="group block">
                  <motion.div
                    whileHover={{ y: -8 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    className="relative aspect-[3/3.65] rounded-t-[999px] rounded-b-[24px] overflow-hidden shadow-arch bg-[#1d1a17]"
                  >
                    <img
                      src={arch.img}
                      alt={arch.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 text-white">
                      <h3 className="font-editorial text-2xl md:text-[1.75rem] font-normal leading-tight mb-1">
                        {arch.title}
                      </h3>
                      <p className="text-[12px] text-white/75 font-light">
                        {arch.sub}
                      </p>
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Repères minimalistes sous les arches */}
          <div className="mt-12 flex items-center gap-2.5 md:ps-36">
            <span className="w-8 h-[2px] rounded-full bg-[#141413]" />
            <span className="w-5 h-[2px] rounded-full bg-[#141413]/20" />
            <span className="w-5 h-[2px] rounded-full bg-[#141413]/20" />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          3. BANDEAU HORIZONTAL — "Explorer notre carte" (catégories live PocketBase)
         ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="py-16 md:py-24">
        <div className="max-w-[1380px] mx-auto px-4 md:px-8">
          <RevealText as="h2" className="font-editorial text-4xl sm:text-5xl text-[#141413] font-normal mb-10">
            {t('home.browse_title')}
          </RevealText>

          {/* Rail horizontal scrollable */}
          <div
            ref={catRailRef}
            className="flex gap-5 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 md:mx-0 md:px-0 snap-x snap-mandatory"
          >
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.07, ease: EASE_LUXURY }}
                className="shrink-0 w-[240px] sm:w-[260px] md:w-[270px] snap-start"
              >
                <Link
                  to={`/menu#cat-${cat.id}`}
                  className="group block"
                >
                  <div className="aspect-[4/3.1] rounded-[20px] overflow-hidden bg-[#ecece9] mb-3.5 shadow-[0_12px_30px_rgba(20,18,16,0.06)]">
                    <img
                      src={cat.image}
                      alt={cat.nom}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                    />
                  </div>
                  <h3 className="font-modern text-[14px] font-semibold text-[#141413] group-hover:text-[#845325] transition-colors">
                    {cat.nom}
                  </h3>
                  <p className="text-[12px] text-[#6e6a65] mt-0.5">
                    {cat.count} {t('home.browse_dishes_count')}
                  </p>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Barre inférieure : lien + flèches */}
          <div className="mt-8 flex items-center justify-between">
            <Link
              to="/menu"
              className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#141413] hover:text-[#845325] transition-colors"
            >
              <span>{t('home.browse_all')}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="iconSm"
                onClick={() => scrollCategories(-1)}
                aria-label="Catégories précédentes"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="iconSm"
                onClick={() => scrollCategories(1)}
                aria-label="Catégories suivantes"
              >
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          4. BANNIÈRE SOMBRE — Orbes photographiques flottants
         ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="py-10 md:py-16 px-4 md:px-8">
        <div className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] bg-[#141210] text-white overflow-hidden px-7 sm:px-12 md:px-16 py-14 md:py-20 min-h-[380px] md:min-h-[420px] flex items-center shadow-editorial">
          {/* Halo ambiant discret */}
          <div
            className="pointer-events-none absolute -top-24 -start-24 w-96 h-96 rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, #c3af9a 0%, transparent 70%)' }}
          />

          {/* Contenu gauche */}
          <div className="relative z-10 max-w-lg">
            <RevealText as="h2" className="font-editorial text-4xl sm:text-5xl md:text-[3.4rem] font-normal leading-[1.06] mb-5">
              <span className="block">{t('home.exp_title_1')}</span>
              <span className="block italic font-light text-[#c3af9a]">{t('home.exp_title_2')}</span>
            </RevealText>

            <RevealText delay={0.1} as="p" className="text-[13.5px] sm:text-sm text-white/65 leading-relaxed mb-9 max-w-md font-light">
              {t('home.exp_desc')}
            </RevealText>

            <RevealText delay={0.2} className="flex flex-wrap items-center gap-3.5">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Button asChild variant="light" size="default">
                  <Link to="/reservation">{t('home.exp_cta')}</Link>
                </Button>
              </motion.div>
              <Button asChild variant="outlineLight" size="default">
                <Link to="/notre-histoire">{t('home.exp_cta_secondary')}</Link>
              </Button>
            </RevealText>
          </div>

          {/* Constellation d'orbes flottants côté opposé au texte (droite en LTR, gauche en RTL) */}
          <div className="hidden lg:block absolute inset-y-0 end-0 w-[52%] pointer-events-none">
            {ORB_LAYOUT.map((orb, i) => (
              <FloatingOrb
                key={orb.positionClass}
                src={MEDIA.orbs[i].src}
                alt={MEDIA.orbs[i].alt}
                sizeClass={orb.sizeClass}
                positionClass={orb.positionClass}
                floatY={orb.floatY}
                duration={orb.duration}
                delay={orb.delay}
              />
            ))}
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          5. ÉDITORIAL 3 COLONNES — "Au cœur de la maison"
         ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="py-16 md:py-24">
        <div className="max-w-[1380px] mx-auto px-4 md:px-8">
          <RevealText as="h2" className="font-editorial text-4xl sm:text-5xl text-[#141413] font-normal mb-10">
            {t('home.journal_title')}
          </RevealText>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7">
            {journalCards.map((card) => (
              <StaggerItem key={card.title}>
                <Link to={card.to} className="group block">
                  <div className="aspect-[16/11] rounded-[20px] overflow-hidden bg-[#ecece9] mb-4 shadow-[0_12px_30px_rgba(20,18,16,0.05)]">
                    <img
                      src={card.img}
                      alt={card.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                    />
                  </div>
                  <h3 className="font-modern text-[14.5px] font-semibold text-[#141413] leading-snug max-w-sm group-hover:text-[#845325] transition-colors">
                    {card.title}
                  </h3>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <div className="mt-9 flex items-center justify-between">
            <Link
              to="/notre-histoire"
              className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#141413] hover:text-[#845325] transition-colors"
            >
              <span>{t('home.journal_all')}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#6e6a65] hover:text-[#141413] transition-colors"
            >
              <span>{t('nav.contact')}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* ══════════════════════════════════════════════════════════════
          6. CARTE LIN DOUX — "Restez informé" (Newsletter + Réseaux)
         ══════════════════════════════════════════════════════════════ */}
      <RevealSection className="pt-4 pb-20 md:pb-24 px-4 md:px-8">
        <div className="max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] bg-[#ecece9] px-6 sm:px-12 md:px-20 py-14 md:py-20">
          <div className="text-center max-w-xl mx-auto mb-12">
            <RevealText as="h2" className="font-editorial text-4xl sm:text-5xl text-[#141413] font-normal mb-3">
              {t('home.tuned_title')}
            </RevealText>
            <RevealText delay={0.1} as="p" className="text-[13px] text-[#6e6a65]">
              {t('home.tuned_sub')}
            </RevealText>
          </div>

          <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-start">
            {/* Par email */}
            <div>
              <p className="text-[13px] font-medium text-[#141413] mb-3.5">
                {t('home.tuned_email_label')}
              </p>
              <AnimatePresence mode="wait">
                {newsletterSent ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="h-12 rounded-full bg-white px-5 flex items-center gap-2.5 text-[13px] text-[#141413] shadow-sm"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#141413] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span>{t('home.tuned_thanks')}</span>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleNewsletterSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center bg-white rounded-full p-1.5 ps-5 shadow-sm focus-within:ring-2 focus-within:ring-[#141413]/15 transition-shadow"
                  >
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder={t('home.tuned_email_placeholder')}
                      className="flex-1 bg-transparent border-0 text-[13px] text-[#141413] placeholder:text-[#6e6a65]/60 focus:outline-none min-w-0"
                    />
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.07 }}
                      whileTap={{ scale: 0.93 }}
                      aria-label="S'inscrire"
                      className="w-9 h-9 rounded-full bg-[#141413] text-white flex items-center justify-center shrink-0 hover:bg-[#2c2a27] transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* Réseaux & accès directs */}
            <div className="md:ps-6">
              <p className="text-[13px] font-medium text-[#141413] mb-3.5">
                {t('home.tuned_social_label')}
              </p>
              <div className="flex items-center gap-3">
                {[
                  { icon: InstagramIcon, label: 'Instagram', to: '/contact' },
                  { icon: Phone, label: 'Téléphone', to: '/contact' },
                  { icon: MapPin, label: 'Localisation', to: '/contact' },
                  { icon: Calendar, label: 'Réserver', to: '/reservation' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <motion.div
                      key={item.label}
                      whileHover={{ y: -3, scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                      <Link
                        to={item.to}
                        aria-label={item.label}
                        className="w-11 h-11 rounded-full bg-white text-[#141413] flex items-center justify-center shadow-sm hover:bg-[#141413] hover:text-white transition-colors duration-300"
                      >
                        <Icon className="w-4 h-4" strokeWidth={1.7} />
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

    </PublicLayout>
  )
}

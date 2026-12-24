import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { ArrowRight, Sparkles } from 'lucide-react'
import pb from '../../lib/pocketbase'
import { MEDIA, getCategoryImage } from '../../lib/media'
import PublicLayout from '../../components/layout/PublicLayout'
import PageSEO from '../../components/seo/PageSEO'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import {
  EASE_LUXURY,
  ParallaxImage,
  RevealSection,
  RevealText,
  StaggerContainer,
  StaggerItem,
  StarburstIcon,
} from '../../components/motion/MotionPrimitives'

export default function Menu() {
  const { t } = useTranslation()
  const location = useLocation()
  const [categories, setCategories] = useState([])
  const [items, setItems] = useState([])
  const [activeCat, setActiveCat] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const charger = async () => {
      try {
        const [cats, plats] = await Promise.all([
          pb.collection('menu_categories').getFullList({ sort: 'ordre', requestKey: null }),
          pb.collection('menu_items').getFullList({
            sort: 'ordre',
            filter: 'disponible = true',
            requestKey: null,
          }),
        ])
        if (!active) return
        setCategories(cats)
        setItems(plats)
      } catch (e) {
        console.error('Erreur chargement menu:', e)
      }
      if (active) setLoading(false)
    }
    charger()
    return () => { active = false }
  }, [])

  // Si on arrive avec une ancre (#cat-xxx) depuis la home, on scrolle doucement dessus
  useEffect(() => {
    if (!loading && location.hash) {
      const id = location.hash.replace('#', '')
      const el = document.getElementById(id)
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
      }
    }
  }, [loading, location.hash])

  const itemsParCategorie = (catId) => items.filter((item) => item.categorie === catId)
  const visibleCategories = activeCat === 'all'
    ? categories
    : categories.filter((c) => c.id === activeCat)

  const getDishPhoto = (item) =>
    item.photo ? `${pb.baseURL}/api/files/${item.collectionId}/${item.id}/${item.photo}` : null

  return (
    <PublicLayout>
      <PageSEO titleKey="seo.menu_title" descKey="seo.menu_desc" path="/menu" />

      {/* ── Hero sombre arrondi ── */}
      <section className="px-4 md:px-8 pt-2 pb-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE_LUXURY }}
          className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[34px] overflow-hidden bg-[#141210] min-h-[340px] md:min-h-[400px] flex items-center justify-center px-6 py-16 text-center shadow-editorial"
        >
          <img
            src={MEDIA.menuHero}
            alt="Gastronomie algérienne"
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
                <Sparkles className="w-3 h-3 text-[#c3af9a]" />
                {t('menu.sous_titre')}
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.18, ease: EASE_LUXURY }}
              className="font-editorial text-5xl sm:text-6xl md:text-7xl text-white font-light leading-[1.04]"
            >
              {t('menu.titre')}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.28, ease: EASE_LUXURY }}
              className="font-editorial italic text-xl md:text-2xl text-[#c3af9a] mt-4 font-light"
            >
              {t('menu.hero_sous_titre')}
            </motion.p>
          </div>
        </motion.div>
      </section>

      {loading ? (
        <div className="min-h-[45vh] flex flex-col items-center justify-center gap-4">
          <StarburstIcon spin className="w-6 h-6 text-[#c3af9a]" />
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#6e6a65]">
            {t('menu.chargement')}
          </p>
        </div>
      ) : categories.length === 0 ? (
        <div className="min-h-[45vh] flex items-center justify-center">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#6e6a65]">
            {t('menu.indisponible')}
          </p>
        </div>
      ) : (
        <>
          {/* ── Barre sticky de filtres par catégorie (pilules Shadcn + Motion layoutId) ── */}
          <div className="sticky top-[76px] z-30 bg-white/92 backdrop-blur-xl border-b border-black/[0.06] py-4">
            <div className="max-w-[1380px] mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                <button
                  type="button"
                  onClick={() => setActiveCat('all')}
                  className={`relative px-5 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                    activeCat === 'all' ? 'text-white' : 'text-[#6e6a65] hover:text-[#141413]'
                  }`}
                >
                  {activeCat === 'all' && (
                    <motion.span
                      layoutId="menu-cat-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#141413]"
                    />
                  )}
                  <span className="relative z-10">{t('menu.toute_carte')} ({items.length})</span>
                </button>

                {categories.map((cat) => {
                  const selected = activeCat === cat.id
                  const count = itemsParCategorie(cat.id).length
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCat(cat.id)}
                      className={`relative px-5 py-2 rounded-full text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                        selected ? 'text-white' : 'text-[#6e6a65] hover:text-[#141413]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="menu-cat-active-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#141413]"
                        />
                      )}
                      <span className="relative z-10">
                        {cat.nom} <span className="opacity-60">({count})</span>
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="hidden lg:block shrink-0">
                <Button asChild size="sm">
                  <Link to="/reservation">
                    {t('nav.reserver')}
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* ── Sections catégories & plats ── */}
          <div className="max-w-[1380px] mx-auto px-4 md:px-8 pt-14 pb-24 space-y-24">
            {visibleCategories.map((cat, catIdx) => {
              const catItems = itemsParCategorie(cat.id)
              const originalIdx = categories.findIndex((c) => c.id === cat.id)
              const catImg = getCategoryImage(cat.nom, originalIdx)

              return (
                <div key={cat.id}>
                  <section id={`cat-${cat.id}`} className="scroll-mt-36">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

                      {/* Colonne gauche sticky : arche visuelle + titre + description */}
                      <div className="lg:col-span-4 lg:sticky lg:top-40">
                        <RevealText>
                          <div className="relative aspect-[4/3.2] rounded-t-[999px] rounded-b-[24px] overflow-hidden mb-6 shadow-editorial bg-[#ecece9]">
                            <img
                              src={catImg}
                              alt={cat.nom}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                            <span className="absolute bottom-4 start-5 rounded-full bg-white/90 backdrop-blur-md px-3.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#141413]">
                              {catItems.length} {t('home.browse_dishes_count')}
                            </span>
                          </div>
                          <h2 className="font-editorial text-4xl md:text-5xl text-[#141413] font-normal">
                            {cat.nom}
                          </h2>
                          {cat.description && (
                            <p className="text-[13.5px] text-[#6e6a65] leading-relaxed mt-3 max-w-sm">
                              {cat.description}
                            </p>
                          )}
                        </RevealText>
                      </div>

                      {/* Colonne droite : cartes des créations */}
                      <div className="lg:col-span-8">
                        {catItems.length === 0 ? (
                          <div className="rounded-[24px] bg-[#faf9f7] p-12 text-center">
                            <p className="text-xs uppercase tracking-[0.2em] text-[#6e6a65]">
                              {t('menu.vide')}
                            </p>
                          </div>
                        ) : (
                          <StaggerContainer className="grid grid-cols-1 gap-4" stagger={0.06}>
                            {catItems.map((item) => {
                              const photo = getDishPhoto(item)
                              return (
                                <StaggerItem key={item.id} y={18}>
                                  <motion.article
                                    whileHover={{ y: -2 }}
                                    transition={{ duration: 0.25, ease: EASE_LUXURY }}
                                    className="group rounded-[22px] bg-[#faf9f7] hover:bg-white border border-black/[0.05] hover:border-black/[0.12] hover:shadow-[0_16px_40px_rgba(20,18,16,0.06)] p-6 sm:p-7 transition-all duration-300"
                                  >
                                    <div className="flex items-start justify-between gap-5">
                                      <div className="flex items-start gap-5 min-w-0">
                                        {photo && (
                                          <img
                                            src={photo}
                                            alt={item.nom}
                                            loading="lazy"
                                            className="w-18 h-18 rounded-2xl object-cover shrink-0 bg-[#ecece9]"
                                          />
                                        )}
                                        <div className="min-w-0">
                                          <h3 className="font-editorial text-2xl sm:text-[1.7rem] text-[#141413] group-hover:text-[#845325] transition-colors leading-snug">
                                            {item.nom}
                                          </h3>
                                          {item.description && (
                                            <p className="text-[13.5px] text-[#6e6a65] leading-relaxed mt-2 max-w-xl font-light">
                                              {item.description}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <span className="shrink-0 rounded-full bg-white group-hover:bg-[#141413] group-hover:text-white border border-black/[0.07] px-4 py-1.5 text-[12px] font-semibold tracking-wide text-[#141413] transition-colors duration-300">
                                        {Number(item.prix).toLocaleString('fr-DZ')} DA
                                      </span>
                                    </div>
                                  </motion.article>
                                </StaggerItem>
                              )
                            })}
                          </StaggerContainer>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* Interlude visuel éditorial après la première catégorie */}
                  {activeCat === 'all' && catIdx === 0 && (
                    <RevealSection className="mt-24">
                      <div className="relative rounded-[28px] md:rounded-[34px] overflow-hidden bg-[#141210] min-h-[340px] md:min-h-[390px] flex items-end p-8 md:p-14 shadow-editorial">
                        <ParallaxImage
                          src={MEDIA.menuInterlude}
                          alt="Art de la terre cuite algérienne"
                          className="!absolute inset-0"
                          imgClassName="opacity-55"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/90 via-[#141210]/35 to-transparent" />
                        <div className="relative z-10 max-w-2xl">
                          <StarburstIcon className="w-5 h-5 text-[#c3af9a] mb-4" />
                          <p className="font-editorial italic text-2xl sm:text-3xl md:text-4xl text-white font-light leading-snug">
                            « {t('menu.citation')} »
                          </p>
                        </div>
                      </div>
                    </RevealSection>
                  )}
                </div>
              )
            })}

            {/* Note de saison + CTA final */}
            <RevealSection>
              <div className="rounded-[28px] bg-[#ecece9] px-8 py-12 md:px-14 md:py-14 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <p className="font-editorial text-3xl text-[#141413]">
                    {t('home.resa_titre')}
                  </p>
                  <p className="text-[13px] text-[#6e6a65] mt-1.5">
                    {t('menu.footer')}
                  </p>
                </div>
                <Button asChild size="lg">
                  <Link to="/reservation">
                    {t('home.cta_reserver')}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </Button>
              </div>
            </RevealSection>
          </div>
        </>
      )}
    </PublicLayout>
  )
}

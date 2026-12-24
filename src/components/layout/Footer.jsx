import { useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Calendar, LayoutGrid, MapPin } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { MEDIA } from '../../lib/media'
import { StarburstIcon } from '../motion/MotionPrimitives'
import { Button } from '../ui/button'

gsap.registerPlugin(ScrollTrigger)

/** Particules dorées atmosphériques (60fps, zéro surcharge GPU) */
function GoldenEmbersCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = canvas.getContext('2d')
    let rafId = 0
    let w = 0
    let h = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 1 + (i % 3) * 0.9,
      vy: 0.08 + (i % 5) * 0.045,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.04 + (i % 4) * 0.02)),
      alpha: 0.16 + (i % 4) * 0.09,
      phase: i * 0.7,
    }))

    let t = 0
    const tick = () => {
      t += 0.012
      ctx.clearRect(0, 0, w, h)

      for (const p of particles) {
        let px = p.x * w + Math.sin(t + p.phase) * 14
        p.y -= p.vy / Math.max(h, 400)
        if (p.y < -0.05) p.y = 1.05
        const py = p.y * h
        const glow = p.alpha * (0.65 + 0.35 * Math.sin(t * 1.6 + p.phase))

        const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 5)
        grad.addColorStop(0, `rgba(232, 205, 168, ${glow})`)
        grad.addColorStop(0.5, `rgba(195, 175, 154, ${glow * 0.35})`)
        grad.addColorStop(1, 'rgba(195, 175, 154, 0)')

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(px, py, p.r * 5, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-[2] opacity-80"
    />
  )
}

export default function Footer() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { role, switchRole } = useAuth()

  const footerRef = useRef(null)
  const bgImgRef = useRef(null)
  const vistaRef = useRef(null)
  const cardRef = useRef(null)

  useEffect(() => {
    if (!footerRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // 1. Parallaxe profond + léger dézoom cinématique sur l'image gastronomique
      gsap.fromTo(
        bgImgRef.current,
        { yPercent: -16, scale: 1.26 },
        {
          yPercent: 12,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 1.15,
            invalidateOnRefresh: true,
          },
        }
      )

      // 2. Contre-parallaxe doux sur le grand titre éditorial supérieur
      gsap.fromTo(
        vistaRef.current,
        { y: 54, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 92%',
            end: 'center 62%',
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        }
      )

      // 3. Élévation fluide du panneau verre fumé des liens du footer
      gsap.fromTo(
        cardRef.current,
        { y: 36, opacity: 0.5 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 78%',
            end: 'bottom bottom',
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        }
      )
    }, footerRef)

    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250)

    return () => {
      clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [pathname])

  const handleOpenDashboard = () => {
    if (role !== 'admin') switchRole('admin')
    navigate('/admin/reservations')
  }

  return (
    <footer className="bg-white px-3 sm:px-6 md:px-8 pt-2 pb-6 md:pb-8">
      <div
        ref={footerRef}
        className="relative max-w-[1380px] mx-auto rounded-[28px] md:rounded-[38px] overflow-hidden bg-[#141210] text-white min-h-[680px] md:min-h-[780px] flex flex-col justify-between shadow-[0_32px_90px_rgba(20,18,16,0.22)]"
      >
        {/* ── Couche 1 : Grande photographie gastronomique algérienne en parallaxe GSAP ── */}
        <div className="pointer-events-none absolute -inset-y-[22%] inset-x-0 z-0 overflow-hidden">
          <img
            ref={bgImgRef}
            src={MEDIA.footerParallax}
            alt="Gastronomie algérienne en plats traditionnels de terre cuite"
            loading="lazy"
            onLoad={() => ScrollTrigger.refresh()}
            className="w-full h-full object-cover object-center will-change-transform brightness-[0.82] contrast-[1.06]"
          />
        </div>

        {/* ── Couche 2 : Voile cinématique espresso & profondeur ── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#141210]/72 via-[#141210]/45 to-[#141210]/94"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 25%, rgba(195,175,154,0.14) 0%, transparent 62%)',
          }}
        />

        {/* ── Couche 3 : Particules dorées flottantes ── */}
        <GoldenEmbersCanvas />

        {/* ── Couche 4 : Grande ouverture éditoriale (contre-parallaxe) ── */}
        <div
          ref={vistaRef}
          className="relative z-10 px-6 sm:px-12 md:px-16 pt-16 sm:pt-20 md:pt-24 pb-12 md:pb-16 text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md px-4 py-1.5 text-[10px] font-medium tracking-[0.22em] uppercase text-[#e6d5c1] mb-6">
            <StarburstIcon spin className="w-3.5 h-3.5 text-[#c3af9a]" />
            <MapPin className="w-3 h-3 text-[#c3af9a]" />
            <span>{t('footer.localisation')}</span>
          </div>

          <h2 className="font-editorial text-4xl sm:text-6xl md:text-[4.6rem] text-white font-light leading-[1.03] tracking-[-0.02em]">
            Algiers <em className="italic font-normal text-[#c3af9a]">Gastronomy</em>
          </h2>

          <p className="font-editorial italic text-xl sm:text-2xl text-white/80 font-light mt-4 max-w-2xl mx-auto">
            {t('footer.description')}
          </p>
        </div>

        {/* ── Couche 5 : Bloc verre fumé avec tous les liens & informations du footer ── */}
        <div ref={cardRef} className="relative z-10 px-4 sm:px-8 md:px-12 pb-8 md:pb-12">
          <div className="rounded-[24px] md:rounded-[28px] bg-[#141210]/62 backdrop-blur-xl border border-white/[0.11] px-6 sm:px-10 md:px-12 pt-10 pb-8 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
            <div className="grid grid-cols-2 md:grid-cols-12 gap-9 md:gap-8 pb-10">

              {/* Col 1 — La Maison */}
              <div className="col-span-1 md:col-span-2">
                <h3 className="font-editorial text-xl font-normal text-white mb-4">
                  {t('footer.nav_titre')}
                </h3>
                <ul className="space-y-2.5 text-[13px] text-white/65">
                  <li>
                    <Link to="/" className="hover:text-[#c3af9a] transition-colors">
                      {t('nav.accueil')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/notre-histoire" className="hover:text-[#c3af9a] transition-colors">
                      {t('nav.histoire')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="hover:text-[#c3af9a] transition-colors">
                      {t('nav.contact')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/reservation" className="hover:text-[#c3af9a] transition-colors">
                      {t('nav.reserver')}
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col 2 — La Carte */}
              <div className="col-span-1 md:col-span-2">
                <h3 className="font-editorial text-xl font-normal text-white mb-4">
                  {t('footer.carte_titre')}
                </h3>
                <ul className="space-y-2.5 text-[13px] text-white/65">
                  <li>
                    <Link to="/menu" className="hover:text-[#c3af9a] transition-colors">
                      Entrées
                    </Link>
                  </li>
                  <li>
                    <Link to="/menu" className="hover:text-[#c3af9a] transition-colors">
                      Plats Signatures
                    </Link>
                  </li>
                  <li>
                    <Link to="/menu" className="hover:text-[#c3af9a] transition-colors">
                      Couscous &amp; Tajines
                    </Link>
                  </li>
                  <li>
                    <Link to="/menu" className="hover:text-[#c3af9a] transition-colors">
                      Desserts &amp; Thés
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Col 3 — Informations */}
              <div className="col-span-2 md:col-span-4">
                <h3 className="font-editorial text-xl font-normal text-white mb-4">
                  {t('footer.infos_titre')}
                </h3>
                <ul className="space-y-2.5 text-[13px] text-white/65">
                  <li>{t('contact.horaires_jours')} {t('contact.horaires_detail')}</li>
                  <li>{t('contact.horaires_ferme')}</li>
                  <li>{t('contact.adresse')} {t('contact.adresse_ville')}</li>
                  <li className="text-[#c3af9a]/90">{t('footer.resa_texte')}</li>
                </ul>
              </div>

              {/* Col 4 — Actions rapides */}
              <div className="col-span-2 md:col-span-4 flex flex-col md:items-end justify-between gap-4">
                <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto md:min-w-[235px]">
                  <Button asChild variant="light" className="justify-between px-5 h-11 rounded-full">
                    <Link to="/reservation">
                      <span className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        {t('footer.resa_btn')}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outlineLight"
                    onClick={handleOpenDashboard}
                    className="justify-between px-5 h-11 rounded-full"
                  >
                    <span className="flex items-center gap-2">
                      <LayoutGrid className="w-3.5 h-3.5" />
                      {t('nav.dashboard')}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Ligne finale marque & droits */}
            <div className="pt-6 border-t border-white/[0.10] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <StarburstIcon className="w-4 h-4 text-[#c3af9a]" />
                <span className="font-modern text-[11px] font-semibold tracking-[0.22em] uppercase text-white">
                  ALGIERS<span className="text-[#c3af9a] mx-0.5">.</span>GASTRONOMY
                </span>
              </div>
              <p className="text-[12px] text-white/55">
                {t('footer.droits')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

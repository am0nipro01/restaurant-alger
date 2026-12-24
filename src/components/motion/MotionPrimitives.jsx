import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { cn } from '../../lib/utils'

// Courbe éditoriale soyeuse (quintic ease-out)
export const EASE_LUXURY = [0.22, 1, 0.36, 1]

export const VIEWPORT_ONCE = { once: true, amount: 0.2 }

/** Étoile solaire signature (marque & encarts éditoriaux) */
export function StarburstIcon({ className = 'w-4 h-4 text-[#c3af9a]', spin = false }) {
  const Svg = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 1.5L13.6 9.4L20.5 4.8L15.4 11.2L22.5 12L15.4 12.8L20.5 19.2L13.6 14.6L12 22.5L10.4 14.6L3.5 19.2L8.6 12.8L1.5 12L8.6 11.2L3.5 4.8L10.4 9.4L12 1.5Z"
        fill="currentColor"
      />
    </svg>
  )

  if (!spin) return Svg

  return (
    <motion.span
      className="inline-flex shrink-0"
      animate={{ rotate: 360 }}
      transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
    >
      {Svg}
    </motion.span>
  )
}

/** Révélation fluide des titres et textes éditoriaux */
export function RevealText({
  children,
  delay = 0,
  y = 26,
  className = '',
  as = 'div',
}) {
  const Component = motion[as] || motion.div
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.75, delay, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </Component>
  )
}

/** Conteneur de section avec fade + élévation douce */
export function RevealSection({ children, delay = 0, className = '' }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, delay, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </motion.section>
  )
}

/** Grille orchestrée en cascade */
export function StaggerContainer({ children, className = '', stagger = 0.09, delay = 0 }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className = '', y = 28 }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.72, ease: EASE_LUXURY },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Image avec parallaxe douce liée au scroll et zoom élégant au survol */
export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  offset = 36,
  children,
}) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset])

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      <motion.img
        src={src}
        alt={alt}
        style={{ y, scale: 1.12 }}
        loading="lazy"
        className={cn(
          'w-full h-full object-cover transition-transform duration-700 ease-out will-change-transform',
          imgClassName
        )}
      />
      {children}
    </div>
  )
}

/** Ligne courbe SVG organique dessinée au scroll (derrière les arches) */
export function ScrollCurveRibbon({ className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'end 0.35'],
  })
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <div ref={ref} className={cn('pointer-events-none select-none', className)} aria-hidden="true">
      <svg
        viewBox="0 0 1440 460"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <motion.path
          d="M -60 400 C 120 420, 90 190, 310 155 C 530 120, 620 65, 760 220 C 900 375, 920 430, 1080 280 C 1240 130, 1340 55, 1510 35"
          stroke="#141413"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeLinecap="round"
          style={{ pathLength }}
        />
      </svg>
    </div>
  )
}

/** Orbe photographique flottant (constellation de la bannière sombre) */
export function FloatingOrb({
  src,
  alt,
  sizeClass,
  positionClass,
  floatY = 10,
  duration = 6,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.72 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.85, delay, ease: EASE_LUXURY }}
      className={cn('absolute rounded-full overflow-hidden shadow-2xl ring-1 ring-white/10', sizeClass, positionClass)}
    >
      <motion.div
        animate={{ y: [-floatY, floatY, -floatY] }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
        className="w-full h-full"
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
        />
      </motion.div>
    </motion.div>
  )
}

/** Micro-interaction tactile pour boutons & pills */
export function MotionPill({ children, className = '' }) {
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={cn('inline-flex', className)}
    >
      {children}
    </motion.div>
  )
}

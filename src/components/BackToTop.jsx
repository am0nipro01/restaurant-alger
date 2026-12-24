import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import { EASE_LUXURY } from './motion/MotionPrimitives'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Ne pas interférer avec la bottom-nav du dashboard admin
  if (pathname.startsWith('/admin')) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.8, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 16 }}
          whileHover={{ y: -3, scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.35, ease: EASE_LUXURY }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Retour en haut"
          className="fixed bottom-7 right-7 z-40 w-11 h-11 rounded-full bg-[#141413] text-white flex items-center justify-center shadow-editorial hover:bg-[#2c2a27] cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" strokeWidth={1.8} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

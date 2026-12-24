import { MotionConfig } from 'motion/react'
import Navbar from './Navbar'
import Footer from './Footer'

export default function PublicLayout({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col min-h-screen bg-white text-[#141413] font-modern selection:bg-[#141413] selection:text-white">
        <Navbar />
        <main className="flex-1 pt-[76px]">
          {children}
        </main>
        <Footer />
      </div>
    </MotionConfig>
  )
}

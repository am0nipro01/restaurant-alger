import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[10px] font-medium tracking-[0.16em] uppercase transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#141413] text-white',
        linen: 'bg-[#ecece9] text-[#141413]',
        taupe: 'bg-[#c3af9a]/20 text-[#845325]',
        outline: 'border border-[#141413]/15 text-[#141413]/75 bg-white',
        darkGlass: 'bg-white/10 text-white/90 border border-white/15 backdrop-blur-md',
      },
    },
    defaultVariants: {
      variant: 'linen',
    },
  }
)

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-xs font-medium tracking-[0.14em] uppercase transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'rounded-full bg-[#141413] text-white hover:bg-[#2c2a27] shadow-sm hover:shadow-md',
        light:
          'rounded-full bg-white text-[#141413] hover:bg-[#f4f2ee] shadow-sm hover:shadow-md',
        outline:
          'rounded-full border border-[#141413]/15 bg-white text-[#141413] hover:border-[#141413]/40 hover:bg-[#faf9f7]',
        outlineLight:
          'rounded-full border border-white/25 bg-white/5 text-white backdrop-blur-sm hover:bg-white hover:text-[#141413]',
        linen:
          'rounded-full bg-[#ecece9] text-[#141413] hover:bg-[#e1e0db]',
        ghost:
          'rounded-full text-[#141413]/70 hover:text-[#141413] hover:bg-[#141413]/5',
        iconCircle:
          'rounded-full bg-[#141413] text-white hover:bg-[#2c2a27] p-0 shadow-md',
        iconLight:
          'rounded-full bg-white text-[#141413] border border-black/5 hover:bg-[#141413] hover:text-white p-0 shadow-sm',
      },
      size: {
        default: 'h-11 px-7 py-2.5 text-[11px]',
        sm: 'h-9 px-5 text-[10px]',
        lg: 'h-12 px-9 text-[11px]',
        icon: 'h-11 w-11',
        iconSm: 'h-9 w-9',
        iconLg: 'h-12 w-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }

import * as React from 'react'
import { cn } from '../../lib/utils'

const Input = React.forwardRef(({ className, type = 'text', ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      'flex h-12 w-full rounded-2xl border border-[#141413]/12 bg-[#faf9f7] px-4 py-2 text-sm text-[#141413] placeholder:text-[#141413]/35 transition-all duration-200 focus:border-[#141413]/45 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#141413]/5 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  />
))
Input.displayName = 'Input'

const Select = React.forwardRef(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'flex h-12 w-full rounded-2xl border border-[#141413]/12 bg-[#faf9f7] px-4 py-2 text-sm text-[#141413] transition-all duration-200 focus:border-[#141413]/45 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#141413]/5 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
      className
    )}
    {...props}
  >
    {children}
  </select>
))
Select.displayName = 'Select'

const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[110px] w-full rounded-2xl border border-[#141413]/12 bg-[#faf9f7] px-4 py-3 text-sm text-[#141413] placeholder:text-[#141413]/35 transition-all duration-200 focus:border-[#141413]/45 focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#141413]/5 disabled:cursor-not-allowed disabled:opacity-50 resize-none',
      className
    )}
    {...props}
  />
))
Textarea.displayName = 'Textarea'

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      'text-[11px] font-medium tracking-[0.12em] uppercase text-[#6e6a65] block mb-2',
      className
    )}
    {...props}
  />
))
Label.displayName = 'Label'

export { Input, Select, Textarea, Label }

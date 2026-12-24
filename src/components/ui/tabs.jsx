import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { cn } from '../../lib/utils'

const Tabs = TabsPrimitive.Root

const TabsList = React.forwardRef(({ className, variant = 'default', ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'inline-flex items-center gap-1 rounded-full p-1',
      variant === 'dark'
        ? 'bg-white/10 text-white/70'
        : 'bg-[#ecece9] text-[#6e6a65]',
      className
    )}
    {...props}
  />
))
TabsList.displayName = TabsPrimitive.List.displayName

const TabsTrigger = React.forwardRef(({ className, variant = 'default', ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[11px] font-medium tracking-[0.12em] uppercase transition-all duration-200 cursor-pointer focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
      variant === 'dark'
        ? 'text-white/70 hover:text-white data-[state=active]:bg-white data-[state=active]:text-[#141413] data-[state=active]:hover:text-[#141413] data-[state=active]:shadow-sm'
        : 'text-[#6e6a65] hover:text-[#141413] data-[state=active]:bg-[#141413] data-[state=active]:text-white data-[state=active]:hover:text-white data-[state=active]:shadow-sm',
      className
    )}
    {...props}
  />
))
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn('mt-4 focus-visible:outline-none', className)}
    {...props}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

export { Tabs, TabsList, TabsTrigger, TabsContent }

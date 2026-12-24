import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '../../lib/utils'

const Select = SelectPrimitive.Root
const SelectGroup = SelectPrimitive.Group
const SelectValue = SelectPrimitive.Value

const SelectTrigger = React.forwardRef(
  ({ className, children, bare = false, ...props }, ref) => (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        bare
          ? 'group flex w-full items-center justify-between gap-2 bg-transparent p-0 text-[14px] font-normal text-[#2b2a28] placeholder:text-[#6e6a65] focus:outline-none cursor-pointer [&>span]:truncate'
          : 'group flex h-12 w-full items-center justify-between gap-2 rounded-[14px] border border-[#e2e1dd] bg-white px-4 py-2 text-[14px] text-[#2b2a28] transition-all duration-200 hover:border-[#c9c7c1] focus:border-[#b8b5ae] focus:outline-none data-[state=open]:rounded-b-none data-[state=open]:border-b-transparent disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer [&>span]:truncate',
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-[#141413]/75 transition-transform duration-200 group-data-[state=open]:rotate-180"
          strokeWidth={1.8}
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
)
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectScrollUpButton = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1 text-[#6e6a65]', className)}
    {...props}
  >
    <ChevronUp className="h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
))
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1 text-[#6e6a65]', className)}
    {...props}
  >
    <ChevronDown className="h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
))
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName

const SelectContent = React.forwardRef(
  ({ className, children, position = 'popper', ...props }, ref) => (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        position={position}
        sideOffset={0}
        className={cn(
          'relative z-[100] max-h-72 min-w-[9rem] overflow-hidden rounded-t-none rounded-b-[14px] border border-t-0 border-[#e2e1dd] bg-white text-[#2b2a28] shadow-[0_14px_30px_rgba(20,18,16,0.08)]',
          className
        )}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            'py-1.5',
            position === 'popper' &&
              'w-full min-w-[var(--radix-select-trigger-width)]'
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
)
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#6e6a65]', className)}
    {...props}
  />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName

const SelectItem = React.forwardRef(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      'relative flex w-full cursor-pointer select-none items-center px-5 py-2.5 text-[14px] text-[#4a4844] outline-none transition-colors hover:bg-[#f6f5f2] hover:text-[#141413] focus:bg-[#f6f5f2] focus:text-[#141413] data-[state=checked]:font-medium data-[state=checked]:text-[#141413] data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
      className
    )}
    {...props}
  >
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('my-1 h-px bg-[#ecebe7]', className)}
    {...props}
  />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
}

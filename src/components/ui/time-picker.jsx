import { Clock } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'
import { cn } from '../../lib/utils'

/**
 * Composant TimePicker épuré (Shadcn Select) — style tiroir blanc attaché.
 */
export function TimePicker({
  value,
  onChange,
  slots = [],
  placeholder = 'Service',
  bare = false,
  className = '',
}) {
  return (
    <Select value={value || ''} onValueChange={onChange}>
      <SelectTrigger bare={bare} className={cn(className)}>
        <span className="flex items-center gap-2.5 truncate">
          {!bare && <Clock className="h-4 w-4 shrink-0 text-[#6e6a65]" strokeWidth={1.6} />}
          <SelectValue placeholder={placeholder} />
        </span>
      </SelectTrigger>
      <SelectContent>
        {slots.map((slot) => (
          <SelectItem key={slot} value={slot} className="tabular-nums">
            {slot}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

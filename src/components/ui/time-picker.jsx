import { Clock } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectGroup,
  SelectTrigger,
  SelectValue,
} from './select'
import { cn } from '../../lib/utils'

/**
 * Composant TimePicker basé sur Shadcn Select (Radix UI)
 * Remplace les sélecteurs natifs et les bulles d'heures par un sélecteur horaire épuré.
 */
export function TimePicker({
  value,
  onChange,
  slots = [],
  placeholder = 'Choisir une heure',
  groupLabel = 'Service du soir',
  bare = false,
  className = '',
}) {
  return (
    <Select value={value || ''} onValueChange={onChange}>
      <SelectTrigger bare={bare} className={cn(className)}>
        <span className="flex items-center gap-2.5 truncate">
          {!bare && <Clock className="h-4 w-4 shrink-0 text-[#845325]" />}
          <SelectValue placeholder={placeholder} />
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {groupLabel && <SelectLabel>{groupLabel}</SelectLabel>}
          {slots.map((slot) => (
            <SelectItem key={slot} value={slot}>
              <span className="flex items-center gap-2.5 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#c3af9a]" />
                {slot}
              </span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

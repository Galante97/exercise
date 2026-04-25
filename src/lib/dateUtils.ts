import { format, isToday, isYesterday, parseISO } from 'date-fns'

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatDisplayDate(isoDate: string): string {
  const d = parseISO(isoDate)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'MMM d, yyyy')
}

export function currentDayOfWeek(): string {
  return format(new Date(), 'EEEE').toLowerCase()
}

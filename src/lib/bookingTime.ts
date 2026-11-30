import type { BookingSlot } from '../types/agap'

const minutesPerDay = 24 * 60

export function parseStartTimeMinutes(startTime: string): number {
  const twelveHour = startTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (twelveHour) {
    const hour = Number(twelveHour[1])
    const minute = Number(twelveHour[2])
    if (hour < 1 || hour > 12 || minute > 59) throw new RangeError(`Invalid start time: ${startTime}`)
    return (hour % 12) * 60 + minute + (twelveHour[3].toUpperCase() === 'PM' ? 12 * 60 : 0)
  }

  const twentyFourHour = startTime.trim().match(/^(\d{1,2}):(\d{2})$/)
  if (twentyFourHour) {
    const hour = Number(twentyFourHour[1])
    const minute = Number(twentyFourHour[2])
    if (hour > 23 || minute > 59) throw new RangeError(`Invalid start time: ${startTime}`)
    return hour * 60 + minute
  }

  throw new RangeError(`Invalid start time: ${startTime}`)
}

function formatClockTime(minutesFromMidnight: number): string {
  const clockMinutes = ((minutesFromMidnight % minutesPerDay) + minutesPerDay) % minutesPerDay
  const hour24 = Math.floor(clockMinutes / 60)
  const minute = clockMinutes % 60
  const meridiem = hour24 < 12 ? 'AM' : 'PM'
  const hour12 = hour24 % 12 || 12
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${meridiem}`
}

export function formatBookingTimeRange(startTime: string, durationMinutes = 60): string {
  if (!Number.isFinite(durationMinutes) || durationMinutes < 0) {
    throw new RangeError(`Invalid duration: ${durationMinutes}`)
  }
  const startMinutes = parseStartTimeMinutes(startTime)
  return `${formatClockTime(startMinutes)} – ${formatClockTime(startMinutes + durationMinutes)}`
}

export function formatDurationBadge(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 0) throw new RangeError(`Invalid duration: ${minutes}`)
  const wholeMinutes = Math.floor(minutes)
  const hours = Math.floor(wholeMinutes / 60)
  const remainder = wholeMinutes % 60
  if (hours === 0) return `${wholeMinutes}m`
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`
}

export function findOverlappingBookingIds(bookings: readonly BookingSlot[]): Set<string> {
  const overlapping = new Set<string>()
  for (let firstIndex = 0; firstIndex < bookings.length; firstIndex += 1) {
    const first = bookings[firstIndex]
    if (first.status === 'Cancelled') continue
    const firstStart = parseStartTimeMinutes(first.startTime)
    const firstEnd = firstStart + (first.durationMinutes ?? 60)

    for (let secondIndex = firstIndex + 1; secondIndex < bookings.length; secondIndex += 1) {
      const second = bookings[secondIndex]
      if (second.status === 'Cancelled' || first.date !== second.date) continue
      if (first.staff && second.staff && first.staff !== second.staff) continue

      const secondStart = parseStartTimeMinutes(second.startTime)
      const secondEnd = secondStart + (second.durationMinutes ?? 60)
      if (firstStart < secondEnd && secondStart < firstEnd) {
        overlapping.add(first.id)
        overlapping.add(second.id)
      }
    }
  }
  return overlapping
}

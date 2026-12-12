// Vite-free so the build scripts can import it under plain Node (timeColors.js
// reads import.meta.env and cannot be).

// Whole calendar days between two dates, DST included: Math.round survives the
// 23- and 25-hour days that the clock changes produce.
export function daysUntil(dateStr, from = new Date()) {
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  const today = new Date(from)
  today.setHours(0, 0, 0, 0)
  return Math.round((target - today) / 86400000)
}

// The timetable year a day belongs to. In Germany, Austria and Switzerland the
// timetable changes on the second Sunday of December, which opens the next year.
export function timetableYear(date) {
  const y = Number(date.slice(0, 4))
  const firstSunday = 1 + (7 - new Date(Date.UTC(y, 11, 1)).getUTCDay()) % 7
  return date >= `${y}-12-${String(firstSunday + 7).padStart(2, '0')}` ? y + 1 : y
}

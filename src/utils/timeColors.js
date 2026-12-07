export const TIME_BUCKETS = [
  { label: 'This week',    max: 7,   color: '#FF2D78' },
  { label: '1–2 weeks',   max: 14,  color: '#FF6B2B' },
  { label: '2–3 weeks',   max: 21,  color: '#FF9500' },
  { label: '3–4 weeks',   max: 28,  color: '#FFD700' },
  { label: '4–6 weeks',   max: 42,  color: '#34C759' },
  { label: '6–8 weeks',   max: 56,  color: '#00C7BE' },
  { label: '1–3 months',  max: 91,  color: '#0A84FF' },
  { label: '3–6 months',  max: 182, color: '#5856D6' },
  // Muted violet rather than #7C3AED: that value is Tailwind's violet-600,
  // the single most recognisable "generated UI" purple. Same hue family,
  // saturation down from 84% to 32%, and it reads slightly better on the
  // dark basemap than the neon version did.
  { label: '>6 months',   max: Infinity, color: '#8253a2' },
]

// Non-colorful builds: a dark, muted violet instead of plain gray, so past
// events still contribute a hint of color without competing with upcoming ones
export const PAST_COLOR = import.meta.env.VITE_COLORFUL_PAST === 'true' ? '#8253a2' : '#4e3d61'

// A date nobody has announced yet. Drawn as an unfilled ring, so this is the
// stroke colour, never a fill. Dark enough that the dated Prides stand out in
// the off-season, when most rings are open, and still 3:1 on the land colour.
export const OPEN_COLOR = '#6b6b6b'

export function colorForDays(days) {
  if (days == null) return OPEN_COLOR
  if (days < 0) return PAST_COLOR
  for (const b of TIME_BUCKETS) {
    if (days <= b.max) return b.color
  }
  return TIME_BUCKETS[TIME_BUCKETS.length - 1].color
}

export function indexColor(score) {
  if (score >= 70) return '#34C759'
  if (score >= 50) return '#FFD700'
  if (score >= 30) return '#FF9500'
  return '#FF2D78'
}

export function indexLabel(score) {
  if (score >= 70) return 'Friendly'
  if (score >= 50) return 'Moderate'
  if (score >= 30) return 'Restrictive'
  return 'Hostile'
}

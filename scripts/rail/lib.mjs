// The parts of the rail computation that need no network and no files.
import { timetableYear } from '../../src/utils/days.js'

// A stop counts as a station if a train of any kind calls there
export const isStation = place => (place?.modes ?? []).some(m => /RAIL|SUBURBAN/.test(m))

export function metres(a, b) {
  const x = (b.lon - a.lon) * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180)
  return Math.hypot(x, b.lat - a.lat) * 111320
}

// "Hinterzarten Bahnhof", "Müllheim (Baden), Bahnhof", "Basel, Bahnhof SBB",
// "Villingen Bahnhof/ZOB", "S+U Alexanderplatz": the feeds each have their own
// habit, and the map should read like a timetable, not like five of them.
export function cleanName(name) {
  return name
    .replace(/^(S\+U|S|U)\s+/, '')
    // before the Bahnhof rule, which turns "Dresden S-Bahnhof Reick" into "Dresden S- Reick"
    .replace(/\s*\bS-(Bahnhof|Bf\.?)(?=\s|$)/g, '')
    .replace(/,?\s*\bBahnhof\b(\/\w+)?/g, ' ')
    .replace(/,\s*Bh?f\.?\s*$/, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,/]+|[\s,/]+$/g, '')
    // the Cologne feed repeats the district: "Köln Porz Bf Porz"
    .replace(/^(.*\s(\S+)) Bf \2$/, '$1')
    // Hamburg's puts it first: "Bf. Bergedorf"
    .replace(/(^|,\s*)Bh?f\.\s+/, '$1')
    // the feeds around Cologne and Aachen end most names in it, Berlin's and
    // Vienna's in "Bhf": "Köln Süd Bf", "Wannsee Bhf (Berlin)". Not "ob Bf" and
    // "unt Bf", upper and lower station of one town, nor "Basel Bad Bf"
    .replace(/(?<!\b(ob|unt|Bad))\s+Bh?f\.?(?=( \([^)]*\))?$)/i, '')
    // only at the end: "Bahnstadt, Hauptbahnhof Süd" is a stop of its own
    .replace(/,?\s+(Hauptbahnhof|Hbf\.?|central train station( \(ZOB\))?)$/, ' Hbf')
    // the Rhine-Ruhr feed marks its S- and U-Bahn stops: "D-Derendorf S", "D-Oberbilk S U",
    // the Cologne one "Köln Nippes S-Bahn"
    .replace(/\s+(S( U)?|S-Bahn)$/, '')
}

// The bus station in front of a station often has more stops in the feeds
// than the station itself: "Merseburg, ZOB" came 32 times, "Merseburg Hbf" 21.
const BUS = /\bZOB\b|\bBus(bf|bahnhof|hof)?\b|Omnibus|Schulbus|central bus|gare rout|autobus/i

// One name for a station that several feeds spell differently: the most
// common cleaned spelling, never a bus stop's or an all-caps one if there is
// another, and the shorter one on a tie.
export function pickName(names) {
  const prefer = (list, ok) => (list.some(ok) ? list.filter(ok) : list)
  const cleaned = names.map(cleanName).filter(Boolean)
  const pool = prefer(prefer(cleaned, n => !BUS.test(n)), n => n !== n.toUpperCase())
  const count = new Map()
  for (const n of pool) count.set(n, (count.get(n) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0]?.[0] ?? names[0]
}

// The bulk answer lists every platform of every feed: 3 296 entries around
// Freiburg for 301 stations. Merged by distance, nearest first.
export function clusterStations(reachable, mergeM = 300) {
  const clusters = []
  const sorted = reachable
    .filter(a => a.k > 0 && isStation(a.place))
    .sort((a, b) => a.duration - b.duration)
  for (const a of sorted) {
    const c = nearest(clusters, a.place, mergeM)
    if (c) { c.names.push(a.place.name); continue }
    clusters.push({ lat: a.place.lat, lon: a.place.lon, names: [a.place.name], oneToAll: a.duration, min: null, transfers: null })
  }
  return clusters
}

// Parts of one station more than 300 m apart are clusters of their own, so the
// map had "Ulm Hbf" twice, at 50 and 61 minutes. Same name within a kilometre
// is one station: such pairs lie up to 911 m apart, and the next one, at
// Graben-Neudorf, 1 471 m. Expects the fastest first and keeps it.
// Same name means up to case, accents and punctuation ("Mainz, Gonsenheim",
// "Mainz-Gonsenheim"), and every stop of a main station is the station, so
// Hamburg's "Hauptbahnhof Süd" goes into "Hamburg Hbf". Pairs found only this
// way lie up to 719 m apart; the next, Mannheim and Ludwigshafen Hbf, 2 521 m.
const stationKey = name => (/Hauptbahnhof|\bHbf\b/i.test(name)
  ? 'Hbf'
  : name.normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase())

export function mergeSameName(stations, mergeM = 1000) {
  const groups = []
  for (const s of stations) {
    const g = groups.find(([k]) => stationKey(k.name) === stationKey(s.name) && metres(k, s) <= mergeM)
    if (g) g.push(s)
    else groups.push([s])
  }
  return groups.map(g => {
    if (g.length === 1) return g[0]
    const names = g.map(s => s.name)
    return { ...g[0], name: names.find(n => / Hbf$/.test(n)) ?? pickName(names) }
  })
}

// The station to ask next, farthest first. One without any time comes before
// one whose time may be the slow train (see compute.mjs): a missing station is
// a hole in the map, a slow one some minutes off. Stuttgart used up the route
// cap on those and left the S-Bahn at 18 to 32 minutes untimed (09.12.2026).
export function nextToAsk(clusters) {
  const open = clusters.filter(c => !c.asked && (c.min == null || c.min > c.oneToAll || c.min > c.before))
  const untimed = open.filter(c => c.min == null)
  const pool = untimed.length ? untimed : open
  return pool.length ? pool.reduce((a, b) => (b.oneToAll > a.oneToAll ? b : a)) : null
}

export function nearest(clusters, p, maxM) {
  let best = null, bestM = maxM
  for (const c of clusters) {
    const m = metres(c, p)
    if (m < bestM) { best = c; bestM = m }
  }
  return best
}

// Every boarding point of an itinerary with its real travel time to the end
// of the last train, which is what the map shows. The bulk query cannot give
// this: its duration runs to the target time, so it includes the wait there
// (median 18 min around Freiburg, up to 98).
export function boardings(itinerary) {
  const legs = itinerary.legs.filter(l => l.mode !== 'WALK')
  if (!legs.length) return []
  const arrival = new Date(legs.at(-1).to.arrival)
  return legs.flatMap((leg, i) =>
    [leg.from, ...(leg.intermediateStops ?? [])]
      .filter(s => s.departure)
      .map(s => ({
        lat: s.lat, lon: s.lon, name: s.name,
        min: Math.round((arrival - new Date(s.departure)) / 60000),
        transfers: legs.length - 1 - i,
      })))
}

export function decodePolyline(str, precision = 6) {
  // Arithmetic instead of bit operations: at precision 7 they overflow 32 bits
  const f = 10 ** precision, out = []
  let i = 0, lat = 0, lon = 0
  while (i < str.length) {
    const d = []
    for (let k = 0; k < 2; k++) {
      let r = 0, s = 0, b
      do { b = str.charCodeAt(i++) - 63; r += (b & 31) * 2 ** s; s += 5 } while (b >= 32)
      d.push(r % 2 ? -(r + 1) / 2 : r / 2)
    }
    lat += d[0]; lon += d[1]
    out.push([lon / f, lat / f])
  }
  return out
}

// Routes into a city share their last stretch, around Freiburg four fifths of
// all points. Drawn on top of each other they also made the main lines look
// brighter than the branches, which meant nothing. Each stretch of track is
// kept once; a line breaks where it joins one already drawn.
export function dedupeLines(lines, decimals = 4) {
  const seen = new Set()
  const runs = []
  for (const line of lines) {
    const pts = line.map(([x, y]) => [+x.toFixed(decimals), +y.toFixed(decimals)])
    let run = []
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1].join(), b = pts[i].join()
      if (a === b) continue
      const key = a < b ? `${a}|${b}` : `${b}|${a}`
      if (seen.has(key)) {
        if (run.length > 1) runs.push(run)
        run = []
        continue
      }
      seen.add(key)
      if (!run.length) run.push(pts[i - 1])
      run.push(pts[i])
    }
    if (run.length > 1) runs.push(run)
  }
  return runs
}

// Douglas-Peucker, tolerance in metres
export function simplify(points, toleranceM = 20) {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  const toM = ([x, y], lat0) => [x * 111320 * Math.cos(lat0 * Math.PI / 180), y * 111320]
  while (stack.length) {
    const [s, e] = stack.pop()
    const lat0 = points[s][1]
    const [ax, ay] = toM(points[s], lat0), [bx, by] = toM(points[e], lat0)
    let worst = -1, worstD = toleranceM
    for (let i = s + 1; i < e; i++) {
      const [px, py] = toM(points[i], lat0)
      const dx = bx - ax, dy = by - ay
      const len2 = dx * dx + dy * dy
      const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0
      const d = Math.hypot(px - ax - t * dx, py - ay - t * dy)
      if (d > worstD) { worst = i; worstD = d }
    }
    if (worst > 0) { keep[worst] = 1; stack.push([s, worst], [worst, e]) }
  }
  return points.filter((_, i) => keep[i])
}

// Local wall-clock time at the Pride as an instant, so 12:00 in July is
// 10:00 UTC and 12:00 in January is 11:00.
export function zonedToUtc(date, time, timeZone = 'Europe/Berlin') {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, hh, mm)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date(guess))
  const get = t => Number(parts.find(p => p.type === t).value)
  const shown = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'))
  return new Date(guess - (shown - guess)).toISOString()
}

// A day that stands in for a Pride beyond the timetable horizon: the same
// weekday (Sunday timetables are thinner than Saturday ones), six weeks out,
// and not between Christmas and Epiphany, when nothing runs to the usual plan.
export function standInDate(today, weekday) {
  const d = new Date(`${today}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 42)
  for (;;) {
    const md = d.toISOString().slice(5, 10)
    const holidays = md >= '12-20' || md <= '01-06'
    if (d.getUTCDay() === weekday && !holidays) return d.toISOString().slice(0, 10)
    d.setUTCDate(d.getUTCDate() + 1)
  }
}

export const weekdayOf = date => new Date(`${date}T00:00:00Z`).getUTCDay()

export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// Whether a file computed earlier still answers a job. A stand-in day stands
// for the regular timetable, and that holds until the December change, so
// recomputing it every month bought the same answer again; with 51 Prides that
// was half the monthly budget (Benedict, 11.12.2026). A real Pride date keeps
// the monthly refresh, at most three runs while it lies within the horizon.
export function isCurrent(old, job, modes, today) {
  if (!old || old.modes !== modes || old.arrival !== job.arrival) return false
  if (job.standIn) {
    return old.standIn === true && weekdayOf(old.date) === weekdayOf(job.date) &&
      timetableYear(old.date) === timetableYear(job.date)
  }
  return old.date === job.date && old.computed >= addDays(today, -25)
}

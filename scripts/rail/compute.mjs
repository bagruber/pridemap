// Travel times by regional rail to DACH Prides, from Transitous.
//
// Once a month: every Pride with a target station (`station`) and a date in
// the next 90 days, which is as far as the loaded timetables reach. The
// SHOWCASE Prides are computed even when their date lies further out, on a
// stand-in day with the same weekday, so the view exists before spring
// (Benedict, 01.12.2026).
//
// Two bulk queries find every station within reach. Then route queries, always
// from the farthest station not yet covered; a route also covers every station
// it passes through, so Freiburg needed 62 of them for 301 stations, not 301.
// The routes are also where the minutes come from: the bulk query's durations
// run to the target time and so include the wait there.
//
//   node scripts/rail/compute.mjs [--only id,id] [--budget 600] [--date YYYY-MM-DD] [--force]
//
// Writes data/rail/<id>.json and removes files of Prides that no longer
// qualify. Never sends more than --budget requests: from 720 a day Transitous
// counts a client as heavy load, and their terms ask for a heads-up before that.
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import {
  addDays, boardings, clusterStations, decodePolyline, dedupeLines, isCurrent, mergeSameName, metres, nearest,
  nextToAsk, pickName, simplify, standInDate, weekdayOf, zonedToUtc,
} from './lib.mjs'

const API = 'https://api.transitous.org/api'
const USER_AGENT = 'pridemap-bahn/1.0 (+https://pridemap.net)'
// The U-Bahn counts as the last mile in the target city. Vienna's S-Bahn trunk
// line bypasses the Hauptbahnhof, and without it Tulln came out at 112 minutes
// with a detour via Deutsch-Wagram instead of 52 (02.12.2026). Only stations
// served by trains are shown either way (isStation).
const MODES = 'REGIONAL_RAIL,REGIONAL_FAST_RAIL,SUBURBAN,SUBWAY'
const LIMIT = 120 // minutes, door of the first train to the end of the last
const REACH = 150 // bulk radius; its durations include the wait at the target
const HORIZON = 90 // days the loaded timetables reach
const ROUTE_CAP = 250 // route queries per Pride at most
const NEAR_M = 3000 // closer than this a station belongs to the Pride's own city
const SHOWCASE = [
  'de-berlin', 'de-hamburg', 'de-koln', 'de-munchen',
  'ch-zurich', 'at-wien', 'de-frankfurt-am-main', 'de-stuttgart',
  'de-bremen', 'de-leipzig', 'de-hannover', 'de-nurnberg', 'at-graz',
  // Stage 1 (11.12.2026): cities over 200,000 people, the largest Prides first,
  // plus Saarbrücken, Linz, Salzburg, Innsbruck and the Swiss cities.
  'de-mannheim', 'de-freiburg-im-breisgau', 'de-dresden', 'de-saarbrucken',
  'de-dusseldorf', 'de-dortmund', 'de-essen', 'de-karlsruhe', 'de-kiel', 'de-wiesbaden',
  'de-augsburg', 'de-kassel', 'de-duisburg', 'de-bochum', 'de-wuppertal', 'de-bielefeld',
  'de-bonn', 'de-munster', 'de-monchengladbach', 'de-aachen', 'de-braunschweig',
  'de-chemnitz', 'de-halle-saale', 'de-magdeburg', 'de-krefeld', 'de-mainz', 'de-lubeck',
  'de-erfurt', 'de-oberhausen', 'de-rostock',
  'at-linz', 'at-salzburg', 'at-innsbruck',
  'ch-basel', 'ch-bern', 'ch-lausanne', 'ch-geneve', 'ch-lugano',
  // Stage 2 (26.12.2026): cities of 100,000 to 200,000 people, the largest
  // Prides first, then alphabetical.
  'de-ulm', 'de-regensburg', 'de-osnabruck', 'de-wurzburg', 'at-klagenfurt', 'de-gelsenkirchen',
  'de-gutersloh', 'de-ingolstadt', 'de-recklinghausen', 'de-paderborn', 'de-bremerhaven', 'de-cottbus',
  'de-darmstadt', 'de-erlangen', 'de-furth', 'de-gottingen', 'de-hanau', 'de-heidelberg', 'de-heilbronn',
  'de-herne', 'de-hildesheim', 'de-jena', 'de-kaiserslautern', 'de-koblenz', 'de-leverkusen', 'de-moers',
  'de-mulheim-an-der-ruhr', 'de-oldenburg', 'de-pforzheim', 'de-potsdam', 'de-remscheid', 'de-reutlingen',
  'de-siegen', 'de-solingen', 'de-trier',
]
const OUT = 'data/rail'

const args = process.argv.slice(2)
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback }
const today = opt('date', new Date().toISOString().slice(0, 10))
const budget = Number(opt('budget', 600))
const only = opt('only')?.split(',')
const force = args.includes('--force')

class BudgetSpent extends Error {}
let sent = 0
const sleep = ms => new Promise(r => setTimeout(r, ms))

// A dropped connection or a busy server is waited out twice. On 01.12.2026 a
// short outage otherwise failed every remaining Pride within seconds.
async function get(path, params) {
  for (let attempt = 1; ; attempt++) {
    if (sent >= budget) throw new BudgetSpent()
    sent++
    let res, text
    try {
      res = await fetch(`${API}${path}?${new URLSearchParams(params)}`, { headers: { 'User-Agent': USER_AGENT } })
      text = await res.text()
    } catch (e) {
      if (attempt < 3) { console.log(`    Netz: ${e.cause?.code ?? e.message}, warte 30 s`); await sleep(30000); continue }
      throw e
    }
    await sleep(2500)
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      console.log(`    HTTP ${res.status}, warte 60 s`)
      await sleep(60000)
      continue
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} ${text.slice(0, 160)}`)
    return JSON.parse(text)
  }
}

async function compute(pride, date, arrival, before = []) {
  const target = pride.station
  const one = `${target.lat},${target.lon}`
  const time = zonedToUtc(date, arrival)
  // The bulk durations run to the target time. With hourly trains the last
  // one can arrive almost an hour early: Cottbus to Berlin is 110 minutes,
  // but its train arrives at 10:59 for 12:00, which made 171 and dropped it.
  // A second query half an hour earlier covers waits up to an hour, for one
  // request instead of a wider radius full of stations beyond two hours.
  const earlier = new Date(new Date(time).getTime() - 30 * 60000).toISOString()
  const reachable = []
  for (const t of [time, earlier]) {
    const { all } = await get('/v6/one-to-all', {
      one, time: t, arriveBy: 'true', maxTravelTime: String(REACH), transitModes: MODES,
    })
    reachable.push(...(all ?? []))
  }
  const clusters = clusterStations(reachable)
  const lines = []
  let routes = 0

  // A station a route only passes through keeps that route's train, which can
  // be the slow one: Wuppertal-Unterbarmen got 71 minutes from a route out of a
  // station further away, while the bulk answer, wait included, promised 68
  // (05.12.2026; the run before had 44). A time above the bulk one cannot be
  // the fastest, so that station is asked too. So is one the previous file had
  // faster: Dieburg came out at 63 instead of 48 (07.12.2026), below the bulk
  // time, but that file had found the faster train.
  for (const s of before) { const c = nearest(clusters, s, 300); if (c) c.before = Math.min(c.before ?? Infinity, s.min) }
  let st
  while (routes < ROUTE_CAP && (st = nextToAsk(clusters))) {
    st.asked = true
    routes++
    let its
    try {
      its = (await get('/v6/plan', {
        fromPlace: `${st.lat},${st.lon}`, toPlace: one, time, arriveBy: 'true', transitModes: MODES,
      })).itineraries ?? []
    } catch (e) {
      if (e instanceof BudgetSpent) throw e
      console.log(`    ${st.names[0]}: ${e.message}`)
      continue
    }
    if (!its.length) continue

    for (const it of its) {
      for (const b of boardings(it)) {
        const c = nearest(clusters, b, 300)
        if (c && (c.min == null || b.min < c.min)) { c.min = b.min; c.transfers = b.transfers }
      }
      for (const leg of it.legs) {
        if (leg.mode !== 'WALK' && leg.legGeometry?.points) {
          lines.push(decodePolyline(leg.legGeometry.points, leg.legGeometry.precision ?? 6))
        }
      }
    }
    // The station asked about takes its time from its own route even when the
    // feed puts that route's first stop a few hundred metres off: Strasbourg
    // had none at all because of that.
    const fastest = its.reduce((a, b) => (b.duration < a.duration ? b : a))
    const own = boardings(fastest)[0]
    if (own && (st.min == null || own.min < st.min)) { st.min = own.min; st.transfers = own.transfers }
  }

  const stations = mergeSameName(clusters
    .filter(c => c.min != null && c.min <= LIMIT && metres(c, target) >= NEAR_M)
    .sort((a, b) => a.min - b.min)
    .map(c => ({ name: pickName(c.names), lat: +c.lat.toFixed(5), lon: +c.lon.toFixed(5), min: c.min, transfers: c.transfers })))
  const untimed = clusters.filter(c => c.min == null).length
  return {
    stations,
    lines: dedupeLines(lines).map(l => simplify(l, 15)).filter(l => l.length > 1),
    routes, untimed,
  }
}

const prides = readdirSync('data/prides')
  .filter(f => /^(de|at|ch)\.json$/i.test(f))
  .flatMap(f => JSON.parse(readFileSync(`data/prides/${f}`, 'utf8')))
  .filter(p => p.station)

const jobs = []
for (const p of prides) {
  const dated = p.editions.filter(e => e.date).sort((a, b) => a.date.localeCompare(b.date))
  const next = dated.find(e => e.date >= today)
  const inReach = next && next.date <= addDays(today, HORIZON)
  if (!inReach && !SHOWCASE.includes(p.id)) continue
  const weekday = weekdayOf((next ?? dated.at(-1))?.date ?? '2027-01-16') // Saturday if nothing is known
  jobs.push({
    pride: p,
    date: inReach ? next.date : standInDate(today, weekday),
    arrival: next?.startTime ?? '12:00',
    standIn: !inReach,
    prideDate: next?.date ?? null,
  })
}
jobs.sort((a, b) => a.standIn - b.standIn || (a.standIn
  ? SHOWCASE.indexOf(a.pride.id) - SHOWCASE.indexOf(b.pride.id)
  : a.date.localeCompare(b.date)))

mkdirSync(OUT, { recursive: true })
if (!only) {
  const wanted = new Set(jobs.map(j => `${j.pride.id}.json`))
  for (const f of readdirSync(OUT).filter(f => f.endsWith('.json') && !wanted.has(f))) {
    unlinkSync(`${OUT}/${f}`)
    console.log(`entfernt: ${f} (Termin vorbei oder kein Zielbahnhof mehr)`)
  }
}

const pending = []
for (const job of jobs) {
  const { pride, date, arrival } = job
  if (only && !only.includes(pride.id)) continue
  const file = `${OUT}/${pride.id}.json`
  const old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
  if (!force && isCurrent(old, job, MODES, today)) {
    console.log(`${pride.id}: aktuell (${old.computed})`)
    continue
  }
  const before = sent
  try {
    console.log(`${pride.id}: ${date} bis ${arrival} an ${pride.station.name}${job.standIn ? ' (Stellvertreter)' : ''}`)
    const r = await compute(pride, date, arrival, old?.stations)
    const json = JSON.stringify({
      pride: pride.id, station: pride.station.name,
      date, arrival, standIn: job.standIn, prideDate: job.prideDate,
      computed: today, modes: MODES,
      stations: r.stations, lines: r.lines,
    })
    writeFileSync(file, json + '\n')
    console.log(`  ${r.stations.length} Bahnhoefe bis ${LIMIT} min, ${r.routes} Routen, ${sent - before} Abfragen,` +
      ` ${r.untimed} ohne Zeit, ${(json.length / 1024).toFixed(0)} KB`)
  } catch (e) {
    if (!(e instanceof BudgetSpent)) { console.log(`  Fehler: ${e.message}`); continue }
    pending.push(pride.id)
  }
}
console.log(`\n${sent} Abfragen von ${budget}.` +
  (pending.length ? ` Budget erschoepft, offen: ${pending.join(', ')}. Morgen weiter.` : ''))

import { describe, expect, it } from 'vitest'
import {
  boardings, cleanName, clusterStations, decodePolyline, dedupeLines, pickName,
  simplify, standInDate, zonedToUtc,
} from './lib.mjs'

describe('cleanName', () => {
  it.each([
    ['Hinterzarten Bahnhof', 'Hinterzarten'],
    ['Müllheim (Baden), Bahnhof', 'Müllheim (Baden)'],
    ['Basel, Bahnhof SBB', 'Basel SBB'],
    ['Villingen Bahnhof/ZOB', 'Villingen'],
    ['S+U Alexanderplatz', 'Alexanderplatz'],
    ['S Hohen Neuendorf', 'Hohen Neuendorf'],
    ['Freiburg(Breisgau) Hbf', 'Freiburg(Breisgau) Hbf'],
    ['Gare de Rouffach', 'Gare de Rouffach'],
  ])('%s → %s', (raw, clean) => expect(cleanName(raw)).toBe(clean))
})

describe('pickName', () => {
  it('prefers mixed case and the common spelling', () => {
    expect(pickName(['BASEL SBB', 'Basel SBB', 'Basel, Bahnhof SBB'])).toBe('Basel SBB')
  })
  it('takes the shorter one on a tie', () => {
    expect(pickName(['Kehl Bahnhof', 'Kehl (Rhein)'])).toBe('Kehl')
  })
})

describe('clusterStations', () => {
  const at = (name, lat, lon, duration, modes = ['REGIONAL_RAIL'], k = 1) =>
    ({ place: { name, lat, lon, modes }, duration, k })

  it('merges platforms of one station and keeps the shortest duration', () => {
    const c = clusterStations([
      at('Kehl Bahnhof', 48.5719, 7.8123, 90),
      at('Kehl, Bahnhof', 48.5721, 7.8126, 80),
      at('Offenburg', 48.4766, 7.9466, 50),
    ])
    expect(c).toHaveLength(2)
    expect(c.find(x => x.names.includes('Kehl Bahnhof')).oneToAll).toBe(80)
  })

  it('drops bus stops and places reached on foot', () => {
    const c = clusterStations([
      at('Rathaus', 48, 8, 20, ['BUS']),
      at('Hbf', 48.1, 8, 3, ['REGIONAL_RAIL'], 0),
    ])
    expect(c).toHaveLength(0)
  })
})

describe('boardings', () => {
  it('times every boarding point to the arrival of the last train', () => {
    const it0 = {
      legs: [
        { mode: 'WALK' },
        {
          mode: 'REGIONAL_RAIL',
          from: { name: 'A', lat: 1, lon: 1, departure: '2027-01-16T09:00:00Z' },
          intermediateStops: [{ name: 'B', lat: 2, lon: 2, departure: '2027-01-16T09:20:00Z' }],
          to: { name: 'C', lat: 3, lon: 3, arrival: '2027-01-16T09:40:00Z' },
        },
        {
          mode: 'REGIONAL_RAIL',
          from: { name: 'C', lat: 3, lon: 3, departure: '2027-01-16T09:50:00Z' },
          to: { name: 'Z', lat: 4, lon: 4, arrival: '2027-01-16T10:30:00Z' },
        },
        { mode: 'WALK' },
      ],
    }
    expect(boardings(it0).map(b => [b.name, b.min, b.transfers])).toEqual([
      ['A', 90, 1], ['B', 70, 1], ['C', 40, 0],
    ])
  })
})

describe('decodePolyline', () => {
  it('reads the Google format at precision 5', () => {
    expect(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@', 5)).toEqual([
      [-120.2, 38.5], [-120.95, 40.7], [-126.453, 43.252],
    ])
  })
})

describe('dedupeLines', () => {
  it('keeps a shared stretch once and breaks the second line there', () => {
    const trunk = [[8, 48], [8, 48.1], [8, 48.2]]
    const runs = dedupeLines([trunk, [[7.9, 47.9], [8, 48], ...trunk.slice(1)]])
    expect(runs).toEqual([trunk, [[7.9, 47.9], [8, 48]]])
  })
})

describe('simplify', () => {
  it('drops points that lie on the line', () => {
    const pts = [[8, 48], [8.0005, 48], [8.001, 48], [8.001, 48.01]]
    expect(simplify(pts, 5)).toEqual([[8, 48], [8.001, 48], [8.001, 48.01]])
  })
})

describe('zonedToUtc', () => {
  it('knows winter and summer time', () => {
    expect(zonedToUtc('2027-01-16', '12:00')).toBe('2027-01-16T11:00:00.000Z')
    expect(zonedToUtc('2027-07-24', '12:00')).toBe('2027-07-24T10:00:00.000Z')
  })
})

describe('standInDate', () => {
  it('keeps the weekday, six weeks out', () => {
    expect(standInDate('2026-12-01', 6)).toBe('2027-01-16')
    expect(standInDate('2026-12-01', 0)).toBe('2027-01-17')
  })
  it('skips Christmas to Epiphany', () => {
    expect(standInDate('2026-11-10', 6)).toBe('2027-01-09')
  })
})

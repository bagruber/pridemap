import { describe, expect, it } from 'vitest'
import {
  boardings, cleanName, clusterStations, decodePolyline, dedupeLines, isCurrent, mergeSameName, nextToAsk, pickName,
  simplify, standInDate, zonedToUtc,
} from './lib.mjs'
import { timetableYear } from '../../src/utils/days.js'

describe('mergeSameName', () => {
  const ulm = { name: 'Ulm Hbf', lat: 48.4, lon: 9.98, min: 50 }
  it('keeps the faster of two parts of one station', () => {
    expect(mergeSameName([ulm, { ...ulm, lat: 48.403, min: 61 }])).toEqual([ulm])
  })
  it('keeps two stations of the same name further apart', () => {
    const other = { ...ulm, lat: 48.414, min: 61 }
    expect(mergeSameName([ulm, other])).toEqual([ulm, other])
  })
  it('keeps neighbours with different names', () => {
    const other = { ...ulm, name: 'Ulm Ost', lat: 48.403 }
    expect(mergeSameName([ulm, other])).toEqual([ulm, other])
  })
  it('takes spellings that differ in punctuation and case for one name', () => {
    const a = { name: 'Mainz, Gonsenheim', lat: 50.0, lon: 8.2, min: 20 }
    expect(mergeSameName([a, { ...a, name: 'Mainz-Gonsenheim', lat: 50.003 }])).toEqual([{ ...a, name: 'Mainz-Gonsenheim' }])
    const b = { name: 'ARTH-GOLDAU', lat: 47.05, lon: 8.55, min: 60 }
    expect(mergeSameName([b, { ...b, name: 'Arth-Goldau', lat: 47.053 }])).toEqual([{ ...b, name: 'Arth-Goldau' }])
  })
  it('counts the stops of a main station as the station', () => {
    const sud = { name: 'Hauptbahnhof Süd', lat: 53.55197, lon: 10.01218, min: 46 }
    const hbf = { name: 'Hamburg Hbf', lat: 53.55238, lon: 10.00749, min: 46 }
    expect(mergeSameName([sud, hbf])).toEqual([{ ...sud, name: 'Hamburg Hbf' }])
  })
  it('keeps two main stations 2.5 km apart', () => {
    const ma = { name: 'Mannheim Hbf', lat: 49.4794, lon: 8.4697, min: 66 }
    const lu = { name: 'Ludwigshafen Hbf', lat: 49.4777, lon: 8.4335, min: 77 }
    expect(mergeSameName([ma, lu])).toEqual([ma, lu])
  })
})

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
    ['Velbert Neviges Markt/Bahnhof', 'Velbert Neviges Markt'],
    ['Gifhorn, Stadt (Bahnhof)', 'Gifhorn, Stadt'],
    ['Bahnhof/ZOB, Kierspe', 'Kierspe'],
    ['Geilenkirchen, Bf', 'Geilenkirchen'],
    ['Grimma ob Bf', 'Grimma ob Bf'],
    ['Delitzsch unt Bf', 'Delitzsch unt Bf'],
    ['Wittgensdorf, Ob Bf', 'Wittgensdorf, Ob Bf'],
    ['Basel Bad Bf', 'Basel Bad Bf'],
    ['Köln Süd Bf', 'Köln Süd'],
    ['Stolberg, Altstadt Bf', 'Stolberg, Altstadt'],
    ['Purbach am Neusiedler See Bf.', 'Purbach am Neusiedler See'],
    ['Hannover Bf Anderten-Misburg', 'Hannover Bf Anderten-Misburg'],
    ['Griebnitzsee Bhf', 'Griebnitzsee'],
    ['Zoologischer Garten Bhf (Berlin)', 'Zoologischer Garten (Berlin)'],
    ['Laxenburg-Biedermannsdorf Bhf.', 'Laxenburg-Biedermannsdorf'],
    ['Bf. Bergedorf', 'Bergedorf'],
    ['Braunschweig, Bhf. Gliesmarode', 'Braunschweig, Gliesmarode'],
    ['Köln Ehrenfeld Bf Ehrenfeld', 'Köln Ehrenfeld'],
    ['Dresden S-Bahnhof Reick', 'Dresden Reick'],
    ['Dresden S-Bf. Pieschen', 'Dresden Pieschen'],
    ['Mönchengladb. Lürrip S-Bf.', 'Mönchengladb. Lürrip'],
    ['D-Derendorf S', 'D-Derendorf'],
    ['D-Oberbilk S U', 'D-Oberbilk'],
    ['Köln Nippes S-Bahn', 'Köln Nippes'],
    ['Mannheim, Hauptbahnhof', 'Mannheim Hbf'],
    ['Mülheim Hauptbahnhof', 'Mülheim Hbf'],
    ['Aachen, Hbf', 'Aachen Hbf'],
    ['Gevelsberg Hbf.', 'Gevelsberg Hbf'],
    ['Duisburg central train station', 'Duisburg Hbf'],
    ['Erfurt central train station (ZOB)', 'Erfurt Hbf'],
    ['Hauptbahnhof', 'Hauptbahnhof'],
    ['Bahnstadt, Hauptbahnhof Süd', 'Bahnstadt, Hauptbahnhof Süd'],
  ])('%s → %s', (raw, clean) => expect(cleanName(raw)).toBe(clean))
})

describe('pickName', () => {
  it('prefers mixed case and the common spelling', () => {
    expect(pickName(['BASEL SBB', 'Basel SBB', 'Basel, Bahnhof SBB'])).toBe('Basel SBB')
  })
  it('takes the shorter one on a tie', () => {
    expect(pickName(['Kehl Bahnhof', 'Kehl (Rhein)'])).toBe('Kehl')
  })
  it('passes over the bus station even when it has more stops', () => {
    expect(pickName([...Array(32).fill('Merseburg, ZOB'), ...Array(21).fill('Merseburg Hbf')])).toBe('Merseburg Hbf')
    expect(pickName([...Array(84).fill('Riesa Busbf/Bahnhof'), 'Riesa, Bahnhof/Busbahnhof', 'Riesa, Bahnhof/Busbahnhof'])).toBe('Riesa')
    expect(pickName(['Geilenkirchen, Bahnhof (Bus)', 'Geilenkirchen, Bahnhof (Bus)', 'Geilenkirchen, Bf'])).toBe('Geilenkirchen')
  })
  it('keeps a bus name when there is nothing else', () => {
    expect(pickName(['Freital Busbf/Bf Deuben'])).toBe('Freital Busbf/Bf Deuben')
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

describe('nextToAsk', () => {
  const st = (name, oneToAll, min = null, more = {}) => ({ name, oneToAll, min, ...more })

  it('asks a station without any time before one whose time may be slow', () => {
    const far = st('Aalen', 110, 104, { before: 95 })
    const near = st('Asperg', 25)
    expect(nextToAsk([far, near]).name).toBe('Asperg')
  })
  it('then the suspect ones, farthest first', () => {
    const c = [st('Asperg', 25, 18, { asked: true }), st('Aalen', 110, 104, { before: 95 }), st('Esslingen', 30, 40)]
    expect(nextToAsk(c).name).toBe('Aalen')
  })
  it('leaves a station alone once asked or when its time holds', () => {
    expect(nextToAsk([st('Aalen', 110, 95, { before: 95 }), st('Asperg', 25, null, { asked: true })])).toBeNull()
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

describe('timetableYear', () => {
  it('turns on the second Sunday of December', () => {
    expect(timetableYear('2026-12-12')).toBe(2026)
    expect(timetableYear('2026-12-13')).toBe(2027)
    expect(timetableYear('2027-01-16')).toBe(2027)
    expect(timetableYear('2027-12-11')).toBe(2027)
    expect(timetableYear('2027-12-12')).toBe(2028)
  })
})

describe('isCurrent', () => {
  const MODES = 'REGIONAL_RAIL,SUBWAY'
  const standIn = { date: '2027-01-16', arrival: '12:00', standIn: true, computed: '2026-12-05', modes: MODES }
  const job = (date, extra = {}) => ({ date, arrival: '12:00', standIn: true, ...extra })

  it('keeps a stand-in day for the rest of its timetable year, however old', () => {
    expect(isCurrent(standIn, job('2027-04-17'), MODES, '2027-03-06')).toBe(true)
  })
  it('recomputes a stand-in when the weekday, the timetable year or the filter changes', () => {
    expect(isCurrent(standIn, job('2027-04-18'), MODES, '2027-03-06')).toBe(false)
    expect(isCurrent(standIn, job('2027-12-18'), MODES, '2027-11-06')).toBe(false)
    expect(isCurrent(standIn, job('2027-04-17'), 'REGIONAL_RAIL', '2027-03-06')).toBe(false)
    expect(isCurrent(standIn, job('2027-04-17', { arrival: '14:00' }), MODES, '2027-03-06')).toBe(false)
  })
  it('recomputes once the real date comes within reach', () => {
    expect(isCurrent(standIn, job('2027-06-26', { standIn: false }), MODES, '2027-04-01')).toBe(false)
  })
  it('refreshes a real date monthly', () => {
    const real = { ...standIn, date: '2027-06-26', standIn: false, computed: '2027-04-01' }
    expect(isCurrent(real, job('2027-06-26', { standIn: false }), MODES, '2027-04-20')).toBe(true)
    expect(isCurrent(real, job('2027-06-26', { standIn: false }), MODES, '2027-05-01')).toBe(false)
  })
})

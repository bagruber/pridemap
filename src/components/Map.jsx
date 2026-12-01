import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import maplibreWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { decode } from '@here/flexpolyline'
import Tooltip from './Tooltip.jsx'
import { colorForDays, OPEN_COLOR } from '../utils/timeColors.js'
import { isFirstTime } from '../utils/firstTime.js'
import { VIEWS } from '../config/views.js'
import { ISO_BANDS } from '../config/isoBands.js'
import { RAIL_COLOR, RAIL_STEPS } from '../config/rail.js'
import { useLang } from '../contexts/LangContext.jsx'
import { t, tf } from '../utils/i18n.js'

// MapLibre 6 laedt seinen Worker als eigenes Modul. Ohne die gebuendelte URL
// findet der Vite-Build ihn nicht, und die Karte bleibt leer.
maplibregl.setWorkerUrl(maplibreWorker)

const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
const HERE_KEY = import.meta.env.VITE_HERE_API_KEY

// Radii at the Europe zoom (4). Below that the dots shrink, above they grow,
// so a zoomed-in city does not show the same 4-px speck as the whole continent.
// Overlap at the continental zoom is wanted: it is what density looks like.
const SIZE_RADIUS       = { small: 3.5, medium: 5.5, large: 8.5 }
const SIZE_RADIUS_HOVER = { small: 5.5, medium: 8, large: 11.5 }

// The factor the radius is multiplied by at each zoom level
const ZOOM_SCALE = [[3, 0.72], [4, 1], [6, 1.5], [9, 2.4], [12, 3.2]]

// Two sources for the same data: clustering can't be toggled on a live source,
// so we keep a plain and a clustered copy and switch layer visibility instead
// of rebuilding the map.
const PARADE_SOURCES = ['parades', 'parades-cluster']
const CIRCLE_LAYERS = ['parades-circles', 'parades-circles-cluster']
const CLUSTER_LAYERS = ['parades-circles-cluster', 'clusters-circle', 'clusters-count']

// Past events render at the very back, then the ones still waiting for a date,
// then the dated ones. Beyond that the order stays as-is (source order).
// Past at the very back, then the ones still waiting for a date, then the
// dated ones — and within each band the big dots below the small ones, so a
// small town is never buried under a metropolis.
const CIRCLE_SORT_KEY = [
  '-',
  ['*', 1000, ['case',
    ['boolean', ['get', 'open'], false], 1,
    ['<', ['get', 'daysUntil'], 0], 0,
    2,
  ]],
  ['get', 'radius'],
]

// MapLibre wants the zoom expression on the outside, so the hover case has to
// sit inside every stop rather than wrapping the interpolation.
const CIRCLE_RADIUS = [
  'interpolate', ['linear'], ['zoom'],
  ...ZOOM_SCALE.flatMap(([z, f]) => [z, [
    '*', f,
    ['case',
      ['boolean', ['feature-state', 'hovered'], false],
      ['get', 'radiusHover'],
      ['get', 'radius']],
  ]]),
]

const CIRCLE_PAINT = {
  'circle-radius': CIRCLE_RADIUS,
  // An open date is a ring with nothing in it: the Pride is there, the date
  // is not. Transparent rather than background-coloured, so overlapping dots
  // stay visible through it.
  'circle-color': ['case', ['boolean', ['get', 'open'], false], 'rgba(0,0,0,0)', ['get', 'color']],
  'circle-opacity': 1,
  // First-time prides wear a gold ring as a "premiere sticker", rescheduled ones
  // a pink one. Pink also appears in the time scale, but only ever as a fill —
  // no dot carries it as a stroke — so the two readings never collide.
  // Selection still wins over both.
  'circle-stroke-width': [
    'case',
    ['boolean', ['feature-state', 'selected'], false], 2,
    ['boolean', ['get', 'firstTime'], false], 2,
    ['to-boolean', ['get', 'movedFrom']], 2,
    ['boolean', ['get', 'open'], false], 1.5,
    0.5,
  ],
  'circle-stroke-color': [
    'case',
    ['boolean', ['feature-state', 'selected'], false], '#ffffff',
    ['boolean', ['get', 'firstTime'], false], '#ffd447',
    ['to-boolean', ['get', 'movedFrom']], '#ff2d78',
    ['boolean', ['get', 'open'], false], OPEN_COLOR,
    // Near-black rather than translucent white: on a dark basemap it is the
    // gap between two overlapping dots that has to read, not a halo.
    '#0e0e0e',
  ],
}

// A small event renders as a 4px-radius dot: an easy target with a mouse and a
// near-impossible one with a thumb. So the click is resolved against a padded
// box rather than the exact pixel, and the feature nearest the tap wins.
const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches
const HIT_PAD = COARSE ? 18 : 4

function pickAt(map, point, candidates = ['parades-circles', 'parades-circles-cluster', 'clusters-circle']) {
  const layers = candidates.filter(l => map.getLayer(l))
  if (!layers.length) return null
  const hits = map.queryRenderedFeatures(
    [[point.x - HIT_PAD, point.y - HIT_PAD], [point.x + HIT_PAD, point.y + HIT_PAD]],
    { layers },
  )
  if (!hits.length) return null

  let best = hits[0]
  let bestDistance = Infinity
  for (const f of hits) {
    const coords = f.geometry?.coordinates
    if (!coords) continue
    const p = map.project(coords)
    const d = (p.x - point.x) ** 2 + (p.y - point.y) ** 2
    if (d < bestDistance) { bestDistance = d; best = f }
  }
  return best
}

// The 5th to 95th percentile of the coordinates instead of fixed Europe
// bounds. Portrait and landscape then both open on where the Prides actually
// are, rather than fitting a wide rectangle into a tall screen and filling it
// with Scandinavia.
function dataBounds(parades) {
  const lons = [], lats = []
  for (const p of parades) {
    if (p.lon == null || p.lat == null) continue
    lons.push(p.lon); lats.push(p.lat)
  }
  if (lons.length < 10) return null
  lons.sort((a, b) => a - b); lats.sort((a, b) => a - b)
  const at = (arr, q) => arr[Math.floor((arr.length - 1) * q)]
  return [[at(lons, 0.05), at(lats, 0.05)], [at(lons, 0.95), at(lats, 0.95)]]
}

// The fit covers the middle 90 % of the Prides. On a phone that is the whole
// screen minus the search and the sheet; on a desktop the generous padding
// brings Iberia, Scandinavia and Greece back into view around it, which is
// what makes the map legible as Europe rather than as a cloud of dots.
const fitPadding = () =>
  (typeof window !== 'undefined' && window.innerWidth < 768)
    ? { top: 72, right: 24, bottom: 196, left: 24 }
    : { top: 80, right: 120, bottom: 80, left: 400 }

function paradesToGeoJSON(parades) {
  return {
    type: 'FeatureCollection',
    features: parades
      .filter(p => p.lat != null && p.lon != null)
      .map(p => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
        properties: {
          id: p.id,
          name: p.name,
          city: p.city,
          // Flattened, because a map feature's properties hold no objects
          cityDe: p.cityNames?.de ?? p.city,
          cityEn: p.cityNames?.en ?? p.city,
          country: p.country,
          lat: p.lat,
          lon: p.lon,
          date: p.date,
          size: p.size,
          daysUntil: p.daysUntil,
          open: !!p.open,
          lastDate: p.lastDate ?? null,
          color: colorForDays(p.daysUntil),
          radius: SIZE_RADIUS[p.size] ?? 5,
          radiusHover: SIZE_RADIUS_HOVER[p.size] ?? 8,
          queerIndex: p.queerIndex,
          website: p.website ?? null,
          instagram: p.instagram ?? null,
          firstYear: p.firstYear ?? null,
          firstTime: isFirstTime(p),
          movedFrom: p.movedFrom ?? null,
        },
      })),
  }
}

const EMPTY = { type: 'FeatureCollection', features: [] }

// The steps from config/rail.js as a style expression: full strength up to the
// first limit, then each step paler
const RAIL_OPACITY = ['step', ['get', 'min'], RAIL_STEPS[0].opacity,
  ...RAIL_STEPS.slice(1).flatMap((s, i) => [RAIL_STEPS[i].upTo + 1, s.opacity])]

// Squares, so a station never reads as a Pride. Drawn at twice the size and
// registered at pixelRatio 2, or it blurs on every phone.
function railStationImage() {
  const px = 18, border = 2
  const data = new Uint8Array(px * px * 4)
  const fill = [parseInt(RAIL_COLOR.slice(1, 3), 16), parseInt(RAIL_COLOR.slice(3, 5), 16), parseInt(RAIL_COLOR.slice(5, 7), 16), 255]
  for (let i = 0; i < px * px; i++) {
    const x = i % px, y = Math.floor(i / px)
    const edge = x < border || y < border || x >= px - border || y >= px - border
    data.set(edge ? [14, 14, 14, 255] : fill, i * 4)
  }
  return { width: px, height: px, data }
}

const railStationsGeo = rail => ({
  type: 'FeatureCollection',
  features: rail.stations.map(s => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [s.lon, s.lat] },
    properties: s,
  })),
})

const railLinesGeo = rail => ({
  type: 'FeatureCollection',
  features: rail.lines.map(coordinates => ({ type: 'Feature', geometry: { type: 'LineString', coordinates }, properties: {} })),
})

// Inside the map's own padding, which already leaves out the sheet or column
const railFitPadding = () =>
  (typeof window !== 'undefined' && window.innerWidth < 768)
    ? { top: 72, right: 24, bottom: 24, left: 24 }
    : { top: 60, right: 40, bottom: 60, left: 400 }

async function fetchIsochrones(lat, lon, isoMode) {
  if (!HERE_KEY) return null
  const mode = isoMode === 'driving-car' ? 'car' : 'bicycle'
  const url = `https://isoline.router.hereapi.com/v8/isolines` +
    `?origin=${lat},${lon}` +
    `&range%5Btype%5D=time` +
    `&range%5Bvalues%5D=1800,3600,5400,7200,9000` +
    `&transportMode=${mode}` +
    `&apiKey=${HERE_KEY}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HERE ${res.status}: ${await res.text()}`)
  return res.json()
}

function hereToGeoJSON(data) {
  const bandBySeconds = Object.fromEntries(ISO_BANDS.map(b => [b.seconds, b]))
  const features = data.isolines.map(isoline => {
    const band = bandBySeconds[isoline.range.value] ?? ISO_BANDS[0]
    const rings = isoline.polygons.map(poly => {
      const { polyline } = decode(poly.outer)
      const ring = polyline.map(([lt, lg]) => [lg, lt])
      const first = ring[0], last = ring[ring.length - 1]
      if (first && (first[0] !== last[0] || first[1] !== last[1])) ring.push(first)
      return ring
    })
    return {
      type: 'Feature',
      properties: { value: isoline.range.value, fillColor: band.color, strokeColor: band.stroke },
      geometry: rings.length === 1
        ? { type: 'Polygon', coordinates: [rings[0]] }
        : { type: 'MultiPolygon', coordinates: rings.map(r => [r]) },
    }
  })
  // largest range first so smaller rings render on top
  features.sort((a, b) => b.properties.value - a.properties.value)
  return { type: 'FeatureCollection', features }
}

export default function Map({
  parades, onSelect, view,
  selectedId,
  isoOrigin, onIsoOriginSet,
  isoMode, isoPinning, onPinningDone,
  flyTo, onFlyToDone,
  clusteringEnabled,
  initialPosition, onViewChange, onReady,
  detailPadding = 0, detailColumn = 0,
  rail = null,
}) {
  const { lang } = useLang()
  const langRef = useRef(lang)
  langRef.current = lang
  const railPopupRef = useRef(null)
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const [tooltip, setTooltip] = useState(null)
  const hoveredRef = useRef(null) // { source, id }
  const selectedIdRef = useRef(selectedId)
  // The initial fit runs once, inside the map's load handler, so it needs the
  // current list without re-running the effect when a filter changes.
  const paradesRef = useRef(parades)
  paradesRef.current = parades
  const detailPaddingRef = useRef(detailPadding)
  detailPaddingRef.current = detailPadding
  const detailColumnRef = useRef(detailColumn)
  detailColumnRef.current = detailColumn
  const isoPinningRef = useRef(false)
  const clusteringRef = useRef(clusteringEnabled)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [isoLoading, setIsoLoading] = useState(false)
  const [isoError, setIsoError] = useState(null)

  useEffect(() => { isoPinningRef.current = isoPinning }, [isoPinning])

  // ── Initialize map ──────────────────────────────────────────────────────────
  useEffect(() => {
    const { center, zoom } = VIEWS[view] ?? VIEWS.europe
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: initialPosition?.center ?? center,
      zoom: initialPosition?.zoom ?? zoom,
      minZoom: 3,
      maxZoom: 12,
      maxBounds: [[-35, 24], [55, 73]],
      attributionControl: { compact: true },
    })
    mapRef.current = map
    // Debug handle: ?walkthrough needs it to drive the tour, ?maphandle exposes
    // it on its own so UI tests can position the map without a tour running.
    const flags = new URLSearchParams(window.location.search)
    if (flags.has('walkthrough') || flags.has('maphandle')) window.__pridemapMap = map

    map.on('moveend', () => {
      onViewChange?.({ center: map.getCenter().toArray(), zoom: map.getZoom() })
    })

    const clearHover = () => {
      if (hoveredRef.current) {
        map.setFeatureState({ source: hoveredRef.current.source, id: hoveredRef.current.id }, { hovered: false })
        hoveredRef.current = null
      }
    }

    const setHover = f => {
      if (hoveredRef.current?.id !== f.properties.id || hoveredRef.current?.source !== f.source) {
        clearHover()
        hoveredRef.current = { source: f.source, id: f.properties.id }
        map.setFeatureState({ source: f.source, id: f.properties.id }, { hovered: true })
      }
    }

    map.on('load', () => {
      const data = paradesToGeoJSON(parades)
      const clustered = clusteringRef.current

      // ── Parade sources: plain + clustered twin ────────────────────────────
      map.addSource('parades', { type: 'geojson', data, promoteId: 'id' })
      map.addSource('parades-cluster', {
        type: 'geojson',
        data,
        promoteId: 'id',
        cluster: true,
        clusterMaxZoom: 7,
        clusterRadius: 35,
        clusterMinPoints: 4,
      })

      map.addLayer({
        id: 'parades-circles',
        type: 'circle',
        source: 'parades',
        layout: {
          visibility: clustered ? 'none' : 'visible',
          'circle-sort-key': CIRCLE_SORT_KEY,
        },
        paint: CIRCLE_PAINT,
      })
      map.addLayer({
        id: 'parades-circles-cluster',
        type: 'circle',
        source: 'parades-cluster',
        filter: ['!', ['has', 'point_count']],
        layout: {
          visibility: clustered ? 'visible' : 'none',
          'circle-sort-key': CIRCLE_SORT_KEY,
        },
        paint: CIRCLE_PAINT,
      })
      map.addLayer({
        id: 'clusters-circle',
        type: 'circle',
        source: 'parades-cluster',
        filter: ['has', 'point_count'],
        layout: { visibility: clustered ? 'visible' : 'none' },
        paint: {
          'circle-color': '#252525',
          'circle-radius': ['step', ['get', 'point_count'], 14, 10, 18, 30, 22],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#555',
        },
      })
      map.addLayer({
        id: 'clusters-count',
        type: 'symbol',
        source: 'parades-cluster',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 11,
          visibility: clustered ? 'visible' : 'none',
        },
        paint: { 'text-color': '#e8e8e8' },
      })

      // ── Isochrone sources + layers ────────────────────────────────────────
      map.addSource('isochrones', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      map.addLayer({
        id: 'iso-fill',
        type: 'fill',
        source: 'isochrones',
        paint: { 'fill-color': ['get', 'fillColor'], 'fill-opacity': 1 },
      }, 'parades-circles')
      map.addLayer({
        id: 'iso-line',
        type: 'line',
        source: 'isochrones',
        paint: { 'line-color': ['get', 'strokeColor'], 'line-width': 1.5, 'line-opacity': 0.9 },
      }, 'parades-circles')

      // ── Rail view: lines and stations below the Prides ───────────────────
      map.addImage('rail-station', railStationImage(), { pixelRatio: 2 })
      map.addSource('rail-lines', { type: 'geojson', data: EMPTY })
      map.addSource('rail-stations', { type: 'geojson', data: EMPTY })
      map.addLayer({
        id: 'rail-lines',
        type: 'line',
        source: 'rail-lines',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': RAIL_COLOR,
          'line-opacity': 0.3,
          'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 10, 2],
        },
      }, 'parades-circles')
      // Overlapping squares give way, nearest first: at a low zoom that is the
      // grouping, and zooming in brings the rest back.
      map.addLayer({
        id: 'rail-stations',
        type: 'symbol',
        source: 'rail-stations',
        layout: {
          'icon-image': 'rail-station',
          'symbol-sort-key': ['get', 'min'],
        },
        paint: { 'icon-opacity': RAIL_OPACITY },
      }, 'parades-circles')
      map.addLayer({
        id: 'rail-labels',
        type: 'symbol',
        source: 'rail-stations',
        minzoom: 9,
        layout: {
          'text-field': ['concat', ['get', 'name'], ' ', ['to-string', ['get', 'min']], '′'],
          'text-font': ['Montserrat Medium', 'Open Sans Regular'],
          'text-size': 11,
          'text-offset': [0, 0.8],
          'text-anchor': 'top',
          'symbol-sort-key': ['get', 'min'],
        },
        paint: {
          'text-color': RAIL_COLOR,
          'text-opacity': RAIL_OPACITY,
          'text-halo-color': '#0e0e0e',
          'text-halo-width': 1.2,
        },
      }, 'parades-circles')

      const railPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 8, className: 'rail-popup' })
      railPopupRef.current = railPopup
      // Built from DOM nodes, not HTML: the names come from other people's feeds
      const showStation = f => {
        const s = f.properties
        const l = langRef.current
        const changes = s.transfers === 0 ? t('railDirect', l)
          : s.transfers === 1 ? t('railTransfer', l) : tf('railTransfers', l, { n: s.transfers })
        const el = document.createElement('div')
        const name = document.createElement('strong')
        name.textContent = s.name
        el.append(name, document.createElement('br'), `${s.min} min · ${changes}`)
        railPopup.setLngLat(f.geometry.coordinates).setDOMContent(el).addTo(map)
      }
      // Hover only with a mouse. After a tap the browser sends emulated mouse
      // events ending in a mouseleave, which closed the popup the tap had
      // just opened; on a touch screen the click handler below shows it.
      if (!COARSE) {
        map.on('mousemove', 'rail-stations', e => {
          map.getCanvas().style.cursor = 'pointer'
          if (e.features[0]) showStation(e.features[0])
        })
        map.on('mouseleave', 'rail-stations', () => {
          map.getCanvas().style.cursor = ''
          railPopup.remove()
        })
      }

      // ── Origin pin source + layers ────────────────────────────────────────
      map.addSource('origin', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      map.addLayer({
        id: 'origin-ring',
        type: 'circle',
        source: 'origin',
        paint: {
          'circle-radius': 10,
          'circle-color': 'transparent',
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#ffffff',
        },
      })
      map.addLayer({
        id: 'origin-dot',
        type: 'circle',
        source: 'origin',
        paint: { 'circle-radius': 4, 'circle-color': '#ffffff' },
      })

      map.on('mouseenter', 'clusters-circle', () => { map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', 'clusters-circle', () => { map.getCanvas().style.cursor = '' })

      // ── Hover / click handlers (both circle layers) ───────────────────────
      for (const layer of CIRCLE_LAYERS) {
        map.on('mouseenter', layer, (e) => {
          map.getCanvas().style.cursor = 'pointer'
          const f = e.features[0]; if (!f) return
          setHover(f)
          const p = f.properties
          setTooltip({ x: e.point.x, y: e.point.y, name: p.name, city: p.city, cityDe: p.cityDe, cityEn: p.cityEn, country: p.country, date: p.date, daysUntil: p.daysUntil, open: p.open, lastDate: p.lastDate, color: p.color })
        })

        map.on('mousemove', layer, (e) => {
          const f = e.features[0]; if (!f) return
          setHover(f)
          const p = f.properties
          setTooltip({ x: e.point.x, y: e.point.y, name: p.name, city: p.city, cityDe: p.cityDe, cityEn: p.cityEn, country: p.country, date: p.date, daysUntil: p.daysUntil, open: p.open, lastDate: p.lastDate, color: p.color })
        })

        map.on('mouseleave', layer, () => {
          map.getCanvas().style.cursor = ''
          clearHover()
          setTooltip(null)
        })

      }

      // One click handler for dots, clusters and empty map alike, so the
      // pick box below is the only thing deciding what got hit.
      map.on('click', async (e) => {
        if (isoPinningRef.current) return
        const f = pickAt(map, e.point)
        if (!f) {
          // A station is only looked at; tapping one must not close the
          // detail it belongs to
          const station = pickAt(map, e.point, ['rail-stations'])
          if (station) { showStation(station); return }
          onSelect(null)
          return
        }

        if (f.properties.cluster_id != null) {
          const zoom = await map.getSource('parades-cluster')
            .getClusterExpansionZoom(f.properties.cluster_id)
          map.easeTo({ center: f.geometry.coordinates, zoom: zoom + 0.5 })
          return
        }
        onSelect(f.properties.id)
      })

      // Apply selection that existed before the style finished loading
      if (selectedIdRef.current != null) {
        for (const src of PARADE_SOURCES)
          map.setFeatureState({ source: src, id: selectedIdRef.current }, { selected: true })
      }

      // Open on where the Prides are, fitted to this screen's shape — unless
      // we are restoring a position the visitor already chose.
      if (!initialPosition) {
        const b = dataBounds(paradesRef.current)
        if (b) map.fitBounds(b, { padding: fitPadding(), duration: 0 })
      }

      setMapLoaded(true)
      onReady?.()
    })

    return () => map.remove()
  }, [])

  // ── Toggle clustering via layer visibility (no map rebuild) ─────────────────
  useEffect(() => {
    clusteringRef.current = clusteringEnabled
    const map = mapRef.current
    if (!map || !mapLoaded || !map.getLayer('parades-circles')) return
    map.setLayoutProperty('parades-circles', 'visibility', clusteringEnabled ? 'none' : 'visible')
    for (const layer of CLUSTER_LAYERS)
      map.setLayoutProperty(layer, 'visibility', clusteringEnabled ? 'visible' : 'none')
  }, [clusteringEnabled, mapLoaded])

  // ── Sync parade data ────────────────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded) return
    const data = paradesToGeoJSON(parades)
    for (const src of PARADE_SOURCES) map.getSource(src)?.setData(data)
  }, [parades, mapLoaded])

  // ── Highlight selected parade ───────────────────────────────────────────────
  useEffect(() => {
    const prev = selectedIdRef.current
    selectedIdRef.current = selectedId
    const map = mapRef.current
    if (!map || !mapLoaded || !map.getSource('parades')) return
    for (const src of PARADE_SOURCES) {
      if (prev != null) map.setFeatureState({ source: src, id: prev }, { selected: false })
      if (selectedId != null) map.setFeatureState({ source: src, id: selectedId }, { selected: true })
    }

    // On a phone the sheet covers the lower half, and the dot that was just
    // tapped was usually under it. Move it into the strip that stays free and
    // come closer, because at the continental zoom "there" says very little.
    const bottom = detailPaddingRef.current
    const right = detailColumnRef.current
    if (selectedId != null && (bottom > 0 || right > 0) && selectedId !== prev) {
      const p = paradesRef.current.find(x => x.id === selectedId)
      if (p?.lat != null) {
        map.easeTo({
          center: [p.lon, p.lat],
          // On a phone the sheet hides most of the map, so come closer. On a
          // desktop the column takes a strip, not the view, so only close in
          // when the map is still showing half a continent.
          zoom: bottom > 0
            ? Math.min(map.getMaxZoom(), map.getZoom() * 2)
            : Math.max(map.getZoom(), 6),
          padding: { top: 0, right, bottom, left: 0 },
          duration: 500,
        })
      }
    }
  }, [selectedId, mapLoaded])

  // Keep the chosen dot above the sheet while the sheet is dragged. Not while
  // the move above is still running: any camera change cancels an easeTo, and
  // this effect fires in the same commit.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded || !selectedId) return
    if (detailPadding <= 0 && detailColumn <= 0) return
    // MapLibre 6 dropped isEasing(); calling it threw and took the app down
    // with every opened detail
    if (map.isMoving()) return
    map.setPadding({ top: 0, right: detailColumn, bottom: detailPadding, left: 0 })
  }, [detailPadding, detailColumn, selectedId, mapLoaded])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded || selectedId) return
    map.setPadding({ top: 0, right: 0, bottom: 0, left: 0 })
  }, [selectedId, mapLoaded])

  // ── Rail view: draw it, and show the whole two-hour reach ──────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapLoaded || !map.getSource('rail-stations')) return
    map.getSource('rail-lines').setData(rail ? railLinesGeo(rail) : EMPTY)
    map.getSource('rail-stations').setData(rail ? railStationsGeo(rail) : EMPTY)
    railPopupRef.current?.remove()
    if (!rail?.stations.length) return
    // The fit works inside the map's padding, and that follows the sheet a
    // frame or two after the legend has made it taller
    const id = setTimeout(() => {
      const lons = rail.stations.map(s => s.lon), lats = rail.stations.map(s => s.lat)
      map.fitBounds(
        [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]],
        { padding: railFitPadding(), maxZoom: 10, duration: 800 },
      )
    }, 150)
    return () => clearTimeout(id)
  }, [rail, mapLoaded])

  // ── Fly to view on switch ───────────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const cfg = VIEWS[view] ?? VIEWS.europe
    map.fitBounds(dataBounds(paradesRef.current) ?? cfg.bounds, { padding: fitPadding(), duration: 1000 })
  }, [view])

  // ── Fly to geolocated position ──────────────────────────────────────────────
  useEffect(() => {
    if (!flyTo || !mapRef.current) return
    mapRef.current.flyTo({ center: flyTo, zoom: 9, duration: 1200 })
    onFlyToDone()
  }, [flyTo])

  // ── Handle isoPinning cursor ────────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (!isoPinning) { map.getCanvas().style.cursor = ''; return }

    map.getCanvas().style.cursor = 'crosshair'

    function handleClick(e) {
      const { lng, lat } = e.lngLat
      onIsoOriginSet([lng, lat])
      onPinningDone()
    }
    map.once('click', handleClick)
    return () => {
      map.off('click', handleClick)
      map.getCanvas().style.cursor = ''
    }
  }, [isoPinning])

  // ── Fetch + render isochrones when origin or mode changes ───────────────────
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const clear = () => {
      if (map.getSource('isochrones')) map.getSource('isochrones').setData({ type: 'FeatureCollection', features: [] })
      if (map.getSource('origin')) map.getSource('origin').setData({ type: 'FeatureCollection', features: [] })
    }

    if (!isoOrigin) { clear(); return }

    const [lon, lat] = isoOrigin

    if (map.getSource('origin')) {
      map.getSource('origin').setData({
        type: 'FeatureCollection',
        features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] } }],
      })
    }

    if (!HERE_KEY) {
      setIsoError('Set VITE_HERE_API_KEY in .env to enable isochrones')
      return
    }

    setIsoLoading(true)
    setIsoError(null)

    fetchIsochrones(lat, lon, isoMode)
      .then(data => {
        if (!map.getSource('isochrones')) return
        map.getSource('isochrones').setData(hereToGeoJSON(data))
      })
      .catch(err => setIsoError(err.message))
      .finally(() => setIsoLoading(false))
  }, [isoOrigin, isoMode])

  return (
    <>
      <div ref={containerRef} className="map-container" />
      {tooltip && <Tooltip {...tooltip} />}
      {isoLoading && <div className="iso-loading">Loading isochrones…</div>}
      {isoError && <div className="iso-error">{isoError}</div>}
    </>
  )
}

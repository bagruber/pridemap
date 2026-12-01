// The rail view has one fixed colour of its own: the time-to-date colours
// belong to the Prides, and a second scale on the same map would collide with
// them. Distance shows as fading instead.
export const RAIL_COLOR = '#ece7dd'

// Three steps rather than a gradient, because a step can be read off and
// named in the legend. The faintest still clears 3:1 on the dark basemap.
export const RAIL_STEPS = [
  { upTo: 30, opacity: 1, label: 'rail30' },
  { upTo: 60, opacity: 0.65, label: 'rail60' },
  { upTo: 120, opacity: 0.4, label: 'rail120' },
]

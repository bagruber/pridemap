// pinkuk.com lists Prides and LGBTQ events per year and country: a block per
// event with its name, a date and a link to its page there. The event pages
// name no source, so a date from here is "announced" at most.
import { textOf } from '../html.mjs'
import { parseEnglishDate } from './gayprideshop.mjs'

// The country pages for Europe, by pinkuk's slug
export const PINKUK_COUNTRIES = {
  uk: 'GB', austria: 'AT', belgium: 'BE', bulgaria: 'BG', croatia: 'HR', cyprus: 'CY',
  'czech-republic': 'CZ', denmark: 'DK', estonia: 'EE', finland: 'FI', france: 'FR',
  germany: 'DE', greece: 'GR', hungary: 'HU', iceland: 'IS', ireland: 'IE', italy: 'IT',
  latvia: 'LV', lithuania: 'LT', luxembourg: 'LU', malta: 'MT', netherlands: 'NL',
  norway: 'NO', poland: 'PL', portugal: 'PT', romania: 'RO', serbia: 'RS', slovakia: 'SK',
  slovenia: 'SI', spain: 'ES', sweden: 'SE', switzerland: 'CH', ukraine: 'UA',
}

export function parsePinkUk(html, { year, country } = {}) {
  const seen = new Set()
  const entries = []
  const blocks = String(html).matchAll(
    /<div id="([^"]+)" class="row alert[^"]*">[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<small>([\s\S]*?)<\/small>[\s\S]*?href="(\/events\/[^"]+)"/g)
  for (const [, id, name, date, href] of blocks) {
    if (seen.has(id)) continue
    seen.add(id)
    const parsed = parseEnglishDate(date, year)
    entries.push({
      name: textOf(name),
      date: parsed.date,
      endDate: parsed.endDate,
      // The page files an event under the nearest bigger town ("Tupton Pride"
      // under Chesterfield), which would match it to that town's Pride
      place: null,
      country,
      countryLabel: null,
      url: `https://pinkuk.com${href}`,
      status: parsed.status,
    })
  }
  return entries
}

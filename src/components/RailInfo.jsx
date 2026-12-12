import { RAIL_COLOR, RAIL_STEPS } from '../config/rail.js'
import { useLang } from '../contexts/LangContext.jsx'
import { t, tf, formatDate } from '../utils/i18n.js'
import { timetableYear } from '../utils/days.js'

/**
 * The legend and the small print of the rail view, shown in the detail while
 * the view is on. The legend does not wait for the data, so the sheet does
 * most of its growing before the map fits the stations into what is left.
 */
export default function RailInfo({ rail, error }) {
  const { lang } = useLang()
  if (error) return <p className="rail-info">{t('railFailed', lang)}</p>

  // The stand-in day itself is not named: a file keeps it for the whole
  // timetable year, so a date would soon read as stale.
  const weekday = rail && formatDate(rail.date, lang, { weekday: 'long' })
  return (
    <div className="rail-info">
      <ul className="rail-steps">
        {RAIL_STEPS.map(s => (
          <li key={s.upTo}>
            <i style={{ background: RAIL_COLOR, opacity: s.opacity }} aria-hidden="true" />
            {t(s.label, lang)}
          </li>
        ))}
      </ul>
      <p>
        {rail ? tf('railArrival', lang, { station: rail.station, time: rail.arrival }) : ' '}
        {rail?.standIn && ` ${tf('railStandIn', lang, { weekday, year: timetableYear(rail.date) })}`}
      </p>
      <p className="rail-fine">
        {t('railCheck', lang)} ·{' '}
        <a href="https://transitous.org/sources/" target="_blank" rel="noopener noreferrer">
          {t('railSource', lang)} ↗
        </a>
      </p>
    </div>
  )
}

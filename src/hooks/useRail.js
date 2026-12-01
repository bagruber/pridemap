import { useEffect, useState } from 'react'

// Fetched once per Pride and session; a file is 20 to 60 kB
const cache = new Map()

/** The rail times for one Pride, loaded when `id` is set. */
export function useRail(id) {
  const [state, setState] = useState({ id: null, data: null, error: false })

  useEffect(() => {
    if (!id) return
    if (cache.has(id)) { setState({ id, data: cache.get(id), error: false }); return }
    let live = true
    fetch(`${import.meta.env.BASE_URL}rail/${id}.json`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(data => { cache.set(id, data); if (live) setState({ id, data, error: false }) })
      .catch(() => { if (live) setState({ id, data: null, error: true }) })
    return () => { live = false }
  }, [id])

  return id && state.id === id ? state : { id, data: null, error: false }
}

import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase.js'

// Live list of every shop in Firestore (vendors/{id}). Menus are loaded separately by useMenu.
// onSnapshot returns an unsubscribe function, which is exactly what the effect cleanup needs.
export function useVendors() {
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError(null)

    const unsubscribe = onSnapshot(
      collection(db, 'vendors'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
        setVendors(list)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [reloadKey])

  const reload = () => setReloadKey((k) => k + 1)
  return { vendors, loading, error, reload }
}

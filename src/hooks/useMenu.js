import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase.js'

// Live menu of one shop: vendors/{vendorId}/menu/{itemId}.
// When vendorId changes the cleanup unsubscribes the old listener before the new one starts.
export function useMenu(vendorId) {
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!vendorId) return undefined
    setLoading(true)
    setError(null)

    const unsubscribe = onSnapshot(
      collection(db, 'vendors', vendorId, 'menu'),
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        items.sort((a, b) => (a.category ?? '').localeCompare(b.category ?? '') || (a.name ?? '').localeCompare(b.name ?? ''))
        setMenu(items)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [vendorId])

  return { menu, loading, error }
}

// Feature: Favourites
// Owner: 2415455
import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase.js'

// Custom hook: listens live to users/{uid}/favourites with onSnapshot and returns the list.
// The effect depends on uid. When it changes (login, logout, another account) React runs the
// cleanup first, which unsubscribes the old listener, and then starts a new one for the new uid.
export function useFavouritesListener(uid) {
  const [favourites, setFavourites] = useState([])
  const [loading, setLoading] = useState(Boolean(uid))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!uid) {
      setFavourites([])
      setLoading(false)
      return undefined
    }
    setLoading(true)
    setError(null)

    const unsubscribe = onSnapshot(
      collection(db, 'users', uid, 'favourites'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => (a.vendorName ?? '').localeCompare(b.vendorName ?? '') || (a.name ?? '').localeCompare(b.name ?? ''))
        setFavourites(list)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [uid])

  return { favourites, loading, error }
}

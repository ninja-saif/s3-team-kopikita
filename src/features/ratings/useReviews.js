// Feature: Ratings and reviews
// Owner: 2416969
import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../../firebase.js'

// Custom hook: live list of every review for one shop (reviews where vendorId == the shop).
// onSnapshot returns an unsubscribe function; returning it from the effect stops the old
// listener when the page closes or the shop changes, so we never leak listeners.
export function useReviews(vendorId) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!vendorId) return undefined
    setLoading(true)
    setError(null)

    const q = query(collection(db, 'reviews'), where('vendorId', '==', vendorId))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        // 'estimate' gives a temporary time for a review we just saved, before the server time arrives.
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }))
        // Newest first. Sorting here (not orderBy) means Firestore needs no extra index.
        list.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
        setReviews(list)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [vendorId])

  const count = reviews.length
  const average = count === 0 ? 0 : reviews.reduce((sum, r) => sum + r.rating, 0) / count

  return { reviews, average, count, loading, error }
}

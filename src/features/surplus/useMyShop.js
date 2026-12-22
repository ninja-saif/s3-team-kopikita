// Feature: Surplus food share
// Owner: 2411067
import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../../firebase.js'

// Finds the shop this account owns (vendors/{id}.ownerUid == uid).
// A student owns no shop, so for them the shop stays null and the page hides the vendor form.
export function useMyShop(uid) {
  const [shop, setShop] = useState(null)

  useEffect(() => {
    if (!uid) {
      setShop(null)
      return undefined
    }
    const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const first = snapshot.docs[0]
        setShop(first ? { id: first.id, ...first.data() } : null)
      },
      (err) => {
        console.error('Could not look up your shop:', err)
        setShop(null)
      },
    )
    return unsubscribe
  }, [uid])

  return shop
}

// Feature: Surplus food share
// Owner: 2411067
import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase.js'

// Live list of a shop's menu items (vendors/{shopId}/menu), used for the Item dropdown.
// With no shop (a student) it returns an empty list and starts no listener.
export function useShopMenu(shopId) {
  const [menu, setMenu] = useState([])

  useEffect(() => {
    if (!shopId) {
      setMenu([])
      return undefined
    }
    const unsubscribe = onSnapshot(
      collection(db, 'vendors', shopId, 'menu'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
        setMenu(list)
      },
      (err) => {
        console.error('Could not load the menu:', err)
        setMenu([])
      },
    )
    return unsubscribe
  }, [shopId])

  return menu
}

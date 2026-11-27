// Feature: Favourites
// Owner: 2415455
import { useMemo } from 'react'
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'
import { useAuth } from '../../hooks/useAuth.js'
import { FavouritesContext } from './favourites-context.js'
import { useFavouritesListener } from './useFavouritesListener.js'

// Favourites live in Context (not local state) because many components need them:
// every heart button on a menu, the Favourites page and the header link.
// One listener here, shared by all of them.
export function FavouritesProvider({ children }) {
  const { user } = useAuth()
  const { favourites, loading, error } = useFavouritesListener(user?.uid)

  const savedIds = useMemo(() => new Set(favourites.map((f) => f.id)), [favourites])

  // Document id = vendorId_itemId, so one item can only be saved once per student.
  const favId = (vendorId, itemId) => `${vendorId}_${itemId}`
  const isFavourite = (vendorId, itemId) => savedIds.has(favId(vendorId, itemId))

  async function toggleFavourite(item, vendor) {
    if (!user) throw new Error('Log in to save favourites.')
    const ref = doc(db, 'users', user.uid, 'favourites', favId(vendor.id, item.id))
    if (savedIds.has(ref.id)) {
      await deleteDoc(ref) // removing a favourite deletes the document: nothing else depends on it
      return
    }
    await setDoc(ref, {
      vendorId: vendor.id,
      vendorName: vendor.name ?? '',
      itemId: item.id,
      name: item.name,
      description: item.description ?? '',
      price: item.price,
      category: item.category ?? 'Other',
      available: item.available !== false,
      createdAt: serverTimestamp(),
    })
  }

  const value = { favourites, loading, error, isFavourite, toggleFavourite }
  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>
}

// Feature: Favourites
// Owner: 2415455
import { useContext } from 'react'
import { FavouritesContext } from './favourites-context.js'

export function useFavourites() {
  const context = useContext(FavouritesContext)
  if (!context) {
    throw new Error('useFavourites must be used inside <FavouritesProvider>')
  }
  return context
}

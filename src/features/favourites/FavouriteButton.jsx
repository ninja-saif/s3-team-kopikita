// Feature: Favourites
// Owner: 2415455
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useFavourites } from './useFavourites.js'
import './favourites.css'

// Heart on a menu item. Guests who click it are sent to log in, then back to this page.
function FavouriteButton({ item, vendor }) {
  const { user } = useAuth()
  const { isFavourite, toggleFavourite } = useFavourites()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)

  if (!vendor) return null
  const active = user ? isFavourite(vendor.id, item.id) : false

  async function handleClick() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    setBusy(true)
    try {
      await toggleFavourite(item, vendor)
    } catch (err) {
      console.error('Could not update favourite:', err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      className={active ? 'fav-btn active' : 'fav-btn'}
      aria-pressed={active}
      aria-label={active ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`}
      disabled={busy}
      onClick={handleClick}
    >
      {active ? '♥' : '♡'}
    </button>
  )
}

export default FavouriteButton

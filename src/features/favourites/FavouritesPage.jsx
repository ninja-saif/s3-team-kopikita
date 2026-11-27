// Feature: Favourites
// Owner: 2415455
import { Link } from 'react-router'
import { useCart } from '../../hooks/useCart.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import { useFavourites } from './useFavourites.js'
import './favourites.css'

// "Reorder fast": every saved item has an Add to cart button, grouped under its shop.
function FavouritesPage() {
  const { favourites, loading, error, toggleFavourite } = useFavourites()
  const { addToCart } = useCart()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  if (favourites.length === 0) {
    return (
      <section>
        <h2 className="section-title">My favourites</h2>
        <p className="muted">Nothing saved yet. Tap the ♡ on a menu item to save it. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My favourites</h2>
      <ul className="fav-list">
        {favourites.map((fav) => {
          // The cart expects the same item shape as a menu item, with the menu item's own id.
          const item = {
            id: fav.itemId,
            name: fav.name,
            description: fav.description,
            price: fav.price,
            category: fav.category,
            available: fav.available,
          }
          return (
            <li key={fav.id} className="card fav-row">
              <div>
                <p className="cart-name">{fav.name}</p>
                <p className="muted">
                  <Link to={`/vendor/${fav.vendorId}`}>{fav.vendorName}</Link> · RM {Number(fav.price).toFixed(2)}
                </p>
              </div>
              <div className="fav-actions">
                <button type="button" className="btn" disabled={!fav.available} onClick={() => addToCart(item)}>
                  {fav.available ? 'Add to cart' : 'Sold out'}
                </button>
                <button
                  type="button"
                  className="link danger"
                  onClick={() => toggleFavourite(item, { id: fav.vendorId, name: fav.vendorName })}
                >
                  Remove
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default FavouritesPage

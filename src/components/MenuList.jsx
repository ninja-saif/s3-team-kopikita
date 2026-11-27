import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'

// MenuList gets addToCart from context instead of an onAdd prop.
// vendor is passed down so features (Favourites) know which shop an item belongs to.
function MenuList({ items, vendor }) {
  const { addToCart } = useCart()

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard key={item.id} item={item} vendor={vendor} onAdd={addToCart} />
      ))}
    </div>
  )
}

export default MenuList

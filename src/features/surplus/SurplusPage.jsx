// Feature: Surplus food share
// Owner: 2411067
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import { useMyShop } from './useMyShop.js'
import { useShopMenu } from './useShopMenu.js'
import { useSurplusPosts } from './useSurplusPosts.js'
import { addPost, claimPost, removePost } from './surplusActions.js'
import './surplus.css'

// Built-in pickup times. Used until /data/surplus-presets.json loads, and if it cannot load at all.
const DEFAULT_PICKUP_TIMES = ['9:00 pm', '9:30 pm', '10:00 pm', '10:30 pm', '11:00 pm', 'Before closing']

const OFFLINE_MESSAGE = 'You are offline. Posting, claiming and removing need a connection.'

// Vendors post leftover food near closing time; students claim it before it is wasted.
function SurplusPage() {
  const { user } = useAuth()
  const shop = useMyShop(user?.uid)
  const menu = useShopMenu(shop?.id)
  const { posts, loading, error } = useSurplusPosts()

  // itemChoice is a menu item id, 'other', or '' (nothing picked yet). Same idea for pickupChoice.
  const [itemChoice, setItemChoice] = useState('')
  const [otherName, setOtherName] = useState('')
  const [price, setPrice] = useState('0')
  const [pickupChoice, setPickupChoice] = useState('')
  const [otherPickup, setOtherPickup] = useState('')
  const [pickupTimes, setPickupTimes] = useState(DEFAULT_PICKUP_TIMES)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  // Load the pickup presets. The service worker caches this file (surplus-presets route in
  // vite.config.js), so it still loads offline. If it fails, the built-in list stays.
  useEffect(() => {
    fetch('/data/surplus-presets.json')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.pickupTimes) && data.pickupTimes.length > 0) {
          setPickupTimes(data.pickupTimes)
        }
      })
      .catch(() => {})
  }, [])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  // Work out the saved values from the dropdowns. They are plain strings and a number,
  // the same kind of values as before, so firestore.rules does not change.
  const pickedItem = menu.find((m) => m.id === itemChoice)
  const itemName = itemChoice === 'other' ? otherName.trim() : pickedItem?.name ?? ''
  const menuPrice = pickedItem ? Number(pickedItem.price) : null
  const pickupBy = pickupChoice === 'other' ? otherPickup.trim() : pickupChoice

  // Show what is still available, plus anything this student claimed or this vendor posted.
  const visible = posts.filter(
    (p) => p.status === 'available' || p.claimedBy === user.uid || p.vendorId === shop?.id,
  )

  // Picking a menu item also fills the price with the menu price, which the vendor can still change.
  function handleItemChange(value) {
    setItemChoice(value)
    const item = menu.find((m) => m.id === value)
    if (item) setPrice(String(Number(item.price)))
  }

  async function handlePost(event) {
    event.preventDefault()
    // Offline writes would wait for a connection and leave the button stuck, so stop early.
    if (!navigator.onLine) {
      setMessage(OFFLINE_MESSAGE)
      return
    }
    const cost = Number(price)
    if (!itemName || !pickupBy || Number.isNaN(cost) || cost < 0) {
      setMessage('Pick an item, a price of 0 or more, and a pickup time.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      await addPost(shop, { itemName, price: cost, pickupBy })
      setItemChoice('')
      setOtherName('')
      setPrice('0')
      setPickupChoice('')
      setOtherPickup('')
    } catch (err) {
      console.error('Could not post surplus:', err)
      setMessage('Could not post this item. Check that you are logged in as the shop owner.')
    } finally {
      setBusy(false)
    }
  }

  async function handleClaim(post) {
    if (!navigator.onLine) {
      setMessage(OFFLINE_MESSAGE)
      return
    }
    setMessage('')
    try {
      await claimPost(post.id, user.uid)
    } catch (err) {
      console.error('Could not claim:', err)
      setMessage('Could not claim this item. Someone may have claimed it first.')
    }
  }

  async function handleRemove(post) {
    if (!navigator.onLine) {
      setMessage(OFFLINE_MESSAGE)
      return
    }
    setMessage('')
    try {
      await removePost(post.id)
    } catch (err) {
      console.error('Could not remove:', err)
      setMessage('Could not remove this post.')
    }
  }

  return (
    <section>
      <h2 className="section-title">Surplus food</h2>
      <p className="muted">Leftover food from shops at closing time. Claim it before it is wasted.</p>

      {shop && (
        <form className="card surplus-form" onSubmit={handlePost}>
          <h3>Post leftover food from {shop.name}</h3>

          <label>
            Item
            <select value={itemChoice} onChange={(e) => handleItemChange(e.target.value)}>
              <option value="">Choose an item...</option>
              {menu.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (RM {Number(m.price).toFixed(2)})
                </option>
              ))}
              <option value="other">Other (type it)</option>
            </select>
          </label>
          {itemChoice === 'other' && (
            <label>
              Item name
              <input value={otherName} maxLength={60} onChange={(e) => setOtherName(e.target.value)} />
            </label>
          )}

          <label>
            Price (RM, 0 for free)
            <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <div className="surplus-quick">
            <button type="button" className="btn" onClick={() => setPrice('0')}>
              Free
            </button>
            <button
              type="button"
              className="btn"
              disabled={menuPrice === null}
              onClick={() => setPrice((menuPrice / 2).toFixed(2))}
            >
              50% off
            </button>
            <button
              type="button"
              className="btn"
              disabled={menuPrice === null}
              onClick={() => setPrice(String(menuPrice))}
            >
              Menu price
            </button>
          </div>

          <label>
            Pick up by
            <select value={pickupChoice} onChange={(e) => setPickupChoice(e.target.value)}>
              <option value="">Choose a time...</option>
              {pickupTimes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="other">Other (type it)</option>
            </select>
          </label>
          {pickupChoice === 'other' && (
            <label>
              Pickup time
              <input value={otherPickup} maxLength={30} placeholder="e.g. 10:15 pm" onChange={(e) => setOtherPickup(e.target.value)} />
            </label>
          )}

          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Posting...' : 'Post item'}
          </button>
        </form>
      )}

      {message && <p className="surplus-message" role="alert">{message}</p>}

      {visible.length === 0 ? (
        <p className="muted">No surplus food right now. Check again near closing time.</p>
      ) : (
        <ul className="surplus-list">
          {visible.map((post) => {
            const isMine = post.vendorId === shop?.id
            const claimedByMe = post.claimedBy === user.uid
            return (
              <li key={post.id} className="card surplus-row">
                <div>
                  <p className="cart-name">{post.itemName}</p>
                  <p className="muted">
                    <Link to={`/vendor/${post.vendorId}`}>{post.vendorName}</Link>
                    {' · '}
                    {Number(post.price) === 0 ? 'Free' : `RM ${Number(post.price).toFixed(2)}`}
                    {' · '}pick up by {post.pickupBy}
                  </p>
                </div>
                <div className="surplus-actions">
                  {post.status === 'available' && !isMine && (
                    <button type="button" className="btn" onClick={() => handleClaim(post)}>
                      Claim
                    </button>
                  )}
                  {post.status === 'claimed' && (
                    <span className="surplus-badge">{claimedByMe ? 'Claimed by you' : 'Claimed'}</span>
                  )}
                  {isMine && (
                    <button type="button" className="link danger" onClick={() => handleRemove(post)}>
                      Remove
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default SurplusPage
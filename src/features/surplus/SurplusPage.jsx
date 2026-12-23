// Feature: Surplus food share
// Owner: 2411067
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import { useMyShop } from './useMyShop.js'
import { useSurplusPosts } from './useSurplusPosts.js'
import { addPost, claimPost, removePost } from './surplusActions.js'
import './surplus.css'

// Vendors post leftover food near closing time; students claim it before it is wasted.
function SurplusPage() {
  const { user } = useAuth()
  const shop = useMyShop(user?.uid)
  const { posts, loading, error } = useSurplusPosts()

  const [itemName, setItemName] = useState('')
  const [price, setPrice] = useState('0')
  const [pickupBy, setPickupBy] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  // Show what is still available, plus anything this student claimed or this vendor posted.
  const visible = posts.filter(
    (p) => p.status === 'available' || p.claimedBy === user.uid || p.vendorId === shop?.id,
  )

  async function handlePost(event) {
    event.preventDefault()
    const name = itemName.trim()
    const when = pickupBy.trim()
    const cost = Number(price)
    if (!name || !when || Number.isNaN(cost) || cost < 0) {
      setMessage('Enter the item, a price of 0 or more, and a pickup time.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      await addPost(shop, { itemName: name, price: cost, pickupBy: when })
      setItemName('')
      setPrice('0')
      setPickupBy('')
    } catch (err) {
      console.error('Could not post surplus:', err)
      setMessage('Could not post this item. Check that you are logged in as the shop owner.')
    } finally {
      setBusy(false)
    }
  }

  async function handleClaim(post) {
    setMessage('')
    try {
      await claimPost(post.id, user.uid)
    } catch (err) {
      console.error('Could not claim:', err)
      setMessage('Could not claim this item. Someone may have claimed it first.')
    }
  }

  async function handleRemove(post) {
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
            <input value={itemName} maxLength={60} onChange={(e) => setItemName(e.target.value)} />
          </label>
          <label>
            Price (RM, 0 for free)
            <input type="number" min="0" step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label>
            Pick up by
            <input value={pickupBy} maxLength={30} placeholder="e.g. 10:30 pm" onChange={(e) => setPickupBy(e.target.value)} />
          </label>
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

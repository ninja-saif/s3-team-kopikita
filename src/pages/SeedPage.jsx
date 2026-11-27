import { useState } from 'react'
import { Link } from 'react-router'
import { doc, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'
import { useAuth } from '../hooks/useAuth.js'

// "My Shop": a vendor (or admin) saves their own shop + menu to Firestore as DATA.
// Ids start with the member's matric number so five shops never clash:
//   vendors/2415455-aizen            vendors/2415455-aizen/menu/2415455-m1
const SAMPLE_MENU = [
  { name: 'Nasi Lemak Ayam', description: 'Coconut rice, fried chicken, sambal and egg', price: 7.5, category: 'Rice', available: true },
  { name: 'Mee Goreng', description: 'Stir-fried yellow noodles with egg', price: 6, category: 'Noodles', available: true },
  { name: 'Teh Tarik', description: 'Pulled milk tea', price: 2.5, category: 'Drinks', available: true },
]

function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function SeedPage() {
  const { user, role } = useAuth()
  const [values, setValues] = useState({
    matric: '',
    name: '',
    location: '',
    openHours: '8:00 am - 10:00 pm',
    menuJson: JSON.stringify(SAMPLE_MENU, null, 2),
  })
  const [status, setStatus] = useState({ type: '', text: '', shopId: '' })
  const [busy, setBusy] = useState(false)

  if (role !== 'vendor' && role !== 'admin') {
    return (
      <section>
        <h2 className="section-title">My Shop</h2>
        <p className="muted">
          Your account is a “{role}”. Ask the Setup lead to make it a vendor, then log out and in again if needed.
        </p>
      </section>
    )
  }

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus({ type: '', text: '', shopId: '' })

    const matric = values.matric.trim()
    const name = values.name.trim()
    if (!/^\d{7}$/.test(matric)) return setStatus({ type: 'error', text: 'Matric must be 7 digits.', shopId: '' })
    if (name.length < 3) return setStatus({ type: 'error', text: 'Shop name needs at least 3 characters.', shopId: '' })

    let menu
    try {
      menu = JSON.parse(values.menuJson)
      if (!Array.isArray(menu) || menu.length === 0) throw new Error('Menu must be a non-empty list.')
      menu.forEach((item, i) => {
        if (!item.name || typeof item.price !== 'number') throw new Error(`Menu item ${i + 1} needs a name and a numeric price.`)
      })
    } catch (err) {
      return setStatus({ type: 'error', text: `Menu JSON problem: ${err.message}`, shopId: '' })
    }

    setBusy(true)
    try {
      const shopId = `${matric}-${slugify(name)}`
      const batch = writeBatch(db)
      batch.set(doc(db, 'vendors', shopId), {
        name,
        location: values.location.trim(),
        openHours: values.openHours.trim(),
        isOpen: true,
        ownerUid: user.uid,
        matric,
      })
      menu.forEach((item, i) => {
        batch.set(doc(db, 'vendors', shopId, 'menu', `${matric}-m${i + 1}`), {
          name: item.name,
          description: item.description ?? '',
          price: item.price,
          category: item.category ?? 'Other',
          available: item.available !== false,
        })
      })
      await batch.commit()
      setStatus({ type: 'ok', text: `Saved ${shopId} with ${menu.length} menu items.`, shopId })
    } catch (err) {
      setStatus({ type: 'error', text: `Could not save: ${err.message}`, shopId: '' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>My Shop</h2>
        <p className="muted">Saves your shop and menu as data. Run it again to update them.</p>
        <label htmlFor="matric">Matric number</label>
        <input id="matric" name="matric" value={values.matric} onChange={handleChange} required />
        <label htmlFor="name">Shop name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} required />
        <label htmlFor="location">Location</label>
        <input id="location" name="location" value={values.location} onChange={handleChange} />
        <label htmlFor="openHours">Opening hours</label>
        <input id="openHours" name="openHours" value={values.openHours} onChange={handleChange} />
        <label htmlFor="menuJson">Menu (JSON list: name, description, price, category, available)</label>
        <textarea id="menuJson" name="menuJson" rows={12} value={values.menuJson} onChange={handleChange} />
        {status.text && (
          <p className={status.type === 'error' ? 'field-error' : 'muted'} role={status.type === 'error' ? 'alert' : 'status'}>
            {status.text} {status.shopId && <Link to={`/vendor/${status.shopId}`}>View shop</Link>}
          </p>
        )}
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save my shop'}</button>
      </form>
    </section>
  )
}

export default SeedPage

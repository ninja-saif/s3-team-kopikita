import { useEffect, useState } from 'react'
import { collection, doc, getDocs, onSnapshot, updateDoc, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'
import { useAuth } from '../hooks/useAuth.js'
import { useVendors } from '../hooks/useVendors.js'

// Admin page (Setup lead only), route /seed:
//   1. Seed: copy every shop in public/api/vendors.json into Firestore (shop + menu subcollection).
//      Re-seeding is safe: it keeps each shop's ownerUid and removes menu items that left the file.
//   2. Roles: make accounts student / vendor / admin.
//   3. Owners: choose which account owns each shop (sets vendors/{id}.ownerUid).
const ROLES = ['student', 'vendor', 'admin']
const cell = { padding: '0.4rem 0.6rem', textAlign: 'left', borderBottom: '1px solid #e3e7ec' }

function AdminTools() {
  const { user } = useAuth()
  const { vendors } = useVendors()
  const [users, setUsers] = useState([])
  const [message, setMessage] = useState({ type: '', text: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }))
        list.sort((a, b) => (a.email ?? '').localeCompare(b.email ?? ''))
        setUsers(list)
      },
      (err) => setMessage({ type: 'error', text: `Could not read users: ${err.message}` }),
    )
    return unsubscribe
  }, [])

  async function seedAll() {
    setBusy(true)
    setMessage({ type: '', text: '' })
    try {
      const res = await fetch('/api/vendors.json', { cache: 'no-store' })
      if (!res.ok) throw new Error(`vendors.json: HTTP ${res.status}`)
      const shops = await res.json()
      for (const shop of shops) {
        const { id, menu = [], ...fields } = shop
        if (!/^\d{7}-/.test(id ?? '')) throw new Error(`Shop id "${id}" must start with a matric number and a dash.`)
        const keep = new Set(menu.map((item) => item.id))
        const existing = await getDocs(collection(db, 'vendors', id, 'menu'))
        const batch = writeBatch(db)
        // merge: true keeps ownerUid if it was already set
        batch.set(doc(db, 'vendors', id), { ...fields, matric: id.split('-')[0] }, { merge: true })
        existing.docs.forEach((d) => {
          if (!keep.has(d.id)) batch.delete(d.ref)
        })
        menu.forEach(({ id: itemId, ...item }) => batch.set(doc(db, 'vendors', id, 'menu', itemId), item))
        await batch.commit()
      }
      setMessage({ type: 'ok', text: `Seeded ${shops.length} shop(s) from public/api/vendors.json.` })
    } catch (err) {
      setMessage({ type: 'error', text: `Seed failed: ${err.message}` })
    } finally {
      setBusy(false)
    }
  }

  async function changeRole(uid, role) {
    try {
      await updateDoc(doc(db, 'users', uid), { role })
    } catch (err) {
      setMessage({ type: 'error', text: `Could not change role: ${err.message}` })
    }
  }

  async function changeOwner(shopId, ownerUid) {
    try {
      await updateDoc(doc(db, 'vendors', shopId), { ownerUid })
    } catch (err) {
      setMessage({ type: 'error', text: `Could not set owner: ${err.message}` })
    }
  }

  return (
    <section>
      <h2 className="section-title">Admin</h2>
      {message.text && (
        <p className={message.type === 'error' ? 'field-error' : 'muted'} role={message.type === 'error' ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}

      <div className="card">
        <h3>1. Seed shops from public/api/vendors.json</h3>
        <p className="muted">Run after a shop pull request is merged and the app is redeployed or restarted.</p>
        <button type="button" className="btn" disabled={busy} onClick={seedAll}>{busy ? 'Seeding…' : 'Seed all shops'}</button>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>2. Roles</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr><th style={cell}>Email</th><th style={cell}>Role</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.uid}>
                <td style={cell}>{u.email ?? u.uid}</td>
                <td style={cell}>
                  <select value={u.role ?? 'student'} disabled={u.uid === user.uid} onChange={(e) => changeRole(u.uid, e.target.value)}>
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted">Your own role is locked so you cannot remove your own admin access.</p>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>3. Shop owners</h3>
        {vendors.length === 0 && <p className="muted">No shops yet. Seed first.</p>}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr><th style={cell}>Shop</th><th style={cell}>Owner</th></tr></thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id}>
                <td style={cell}>{v.name} <span className="muted">({v.id})</span></td>
                <td style={cell}>
                  <select value={v.ownerUid ?? ''} onChange={(e) => changeOwner(v.id, e.target.value)}>
                    <option value="">(no owner)</option>
                    {users.map((u) => <option key={u.uid} value={u.uid}>{u.email ?? u.uid} · {u.role}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function SeedPage() {
  const { role } = useAuth()
  if (role !== 'admin') {
    return (
      <section>
        <h2 className="section-title">Admin</h2>
        <p className="muted">Only the Setup lead (admin) can use this page.</p>
      </section>
    )
  }
  return <AdminTools />
}

export default SeedPage

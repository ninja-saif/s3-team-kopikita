// Feature: Ratings and reviews
// Owner: 2416969
import { useState } from 'react'
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'
import Stars from './Stars.jsx'

export const MAX_TEXT = 300 // same limit as firestore.rules

// The signed-in student's own review of one shop. myReview is their saved review (or undefined).
// Document id = vendorId_uid, so each student has at most ONE review per shop:
// saving again overwrites it (an edit) instead of adding a second one.
function ReviewForm({ vendor, user, myReview }) {
  const [rating, setRating] = useState(myReview?.rating ?? 0)
  const [text, setText] = useState(myReview?.text ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const ref = doc(db, 'reviews', `${vendor.id}_${user.uid}`)

  async function handleSubmit(event) {
    event.preventDefault()
    if (rating < 1) return setMessage('Pick 1 to 5 stars first.')
    setBusy(true)
    setMessage('')
    try {
      await setDoc(ref, {
        vendorId: vendor.id,
        studentUid: user.uid,
        studentName: (user.displayName || 'Student').slice(0, 40),
        rating,
        text: text.trim(),
        createdAt: serverTimestamp(),
      })
      setMessage('Saved. Thank you!')
    } catch (err) {
      setMessage(`Could not save: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    setBusy(true)
    try {
      await deleteDoc(ref)
      setRating(0)
      setText('')
      setMessage('Your review was deleted.')
    } catch (err) {
      setMessage(`Could not delete: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card form review-form" onSubmit={handleSubmit}>
      <h4>{myReview ? 'Edit your review' : 'Rate this shop'}</h4>
      <Stars value={rating} onChange={setRating} />
      <label htmlFor="review-text">Short review (optional)</label>
      <textarea
        id="review-text"
        rows={3}
        maxLength={MAX_TEXT}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What did you order? How was it?"
      />
      <p className="muted small">{text.length}/{MAX_TEXT}</p>
      {message && <p className="muted" role="status">{message}</p>}
      <div className="review-actions">
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save review'}</button>
        {myReview && (
          <button type="button" className="link danger" disabled={busy} onClick={handleDelete}>
            Delete my review
          </button>
        )}
      </div>
    </form>
  )
}

export default ReviewForm

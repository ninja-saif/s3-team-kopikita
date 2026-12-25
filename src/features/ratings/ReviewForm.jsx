// Feature: Ratings and reviews
// Owner: 2416969
import { useState } from 'react'
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'
import Stars from './Stars.jsx'
import { useRatingTags } from './useRatingTags.js'

export const MAX_TEXT = 300 // same limit as firestore.rules

// The signed-in student's own review of one shop. myReview is their saved review (or undefined).
// Document id = vendorId_uid, so each student has at most ONE review per shop:
// saving again overwrites it (an edit) instead of adding a second one.
// busy, send and setMessage come from useSendReview.js.
function ReviewForm({ vendor, user, myReview, busy, send, setMessage }) {
  const [rating, setRating] = useState(myReview?.rating ?? 0)
  const [text, setText] = useState(myReview?.text ?? '')

  const tags = useRatingTags()

  const ref = doc(db, 'reviews', `${vendor.id}_${user.uid}`)

  // Tapping a quick tag adds it to the end of the review text.
  function addTag(tag) {
    const next = text.trim() ? `${text.trim()}, ${tag}` : tag
    if (next.length > MAX_TEXT) return setMessage(`No room for "${tag}": a review can have ${MAX_TEXT} characters.`)
    setText(next)
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (rating < 1) return setMessage('Pick 1 to 5 stars first.')
    const write = setDoc(ref, {
      vendorId: vendor.id,
      studentUid: user.uid,
      studentName: (user.displayName || 'Student').slice(0, 40),
      rating,
      text: text.trim(),
      createdAt: serverTimestamp(),
    })
    send(write, 'Saved. Thank you!', 'No connection. Your review is kept on this device and will be sent when you are back online.')
  }

  async function handleDelete() {
    const old = { rating: myReview.rating, text: myReview.text }
    setRating(0)
    setText('')
    const ok = await send(
      deleteDoc(ref),
      'Your review was deleted.',
      'No connection. Your review is deleted on this device and the delete will be sent when you are back online.',
    )
    if (!ok) {
      setRating(old.rating)
      setText(old.text)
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
      {tags.length > 0 && (
        <div className="review-tags" role="group" aria-label="Quick tags">
          {tags.map((tag) => (
            <button key={tag} type="button" className="review-tag" disabled={text.includes(tag)} onClick={() => addTag(tag)}>
              + {tag}
            </button>
          ))}
        </div>
      )}
      <p className="muted small">{text.length}/{MAX_TEXT}</p>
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

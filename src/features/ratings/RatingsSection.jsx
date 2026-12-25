// Feature: Ratings and reviews
// Owner: 2416969
import { Link, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useReviews } from './useReviews.js'
import { useSendReview } from './useSendReview.js'
import Stars from './Stars.jsx'
import ReviewForm from './ReviewForm.jsx'
import './ratings.css'

const RECENT = 5 // how many recent reviews to show

// Shown at the bottom of every vendor page: average rating, the review form, recent reviews.
function RatingsSection({ vendor }) {
  const { user } = useAuth()
  const location = useLocation()
  const { reviews, average, count, loading, error, fromCache } = useReviews(vendor.id)

  const myReview = user ? reviews.find((r) => r.studentUid === user.uid) : undefined
  const { busy, message, setMessage, send } = useSendReview(user, myReview)
  const offline = fromCache && !navigator.onLine // showing the copy Firestore keeps on this device
  const isOwner = user && vendor.ownerUid === user.uid // a vendor can't review their own shop

  // Which box to show depends on who is looking.
  let formArea
  if (!user) {
    formArea = (
      <p className="muted">
        <Link to="/login" state={{ from: location.pathname }}>Log in</Link> to rate this shop.
      </p>
    )
  } else if (isOwner) {
    formArea = <p className="muted">This is your shop, so you can't review it.</p>
  } else if (!loading) {
    formArea = (
      <ReviewForm vendor={vendor} user={user} myReview={myReview} busy={busy} send={send} setMessage={setMessage} />
    )
  }

  return (
    <section className="ratings">
      <h3 className="section-title">Ratings and reviews</h3>
      {error && <p className="field-error" role="alert">Could not load reviews: {error}</p>}

      {offline && <p className="muted small" role="status">You are offline. Showing the reviews saved on this device.</p>}

      <p className="rating-summary">
        {count === 0 ? (
          <span className="muted">{offline ? 'No reviews saved on this device for this shop.' : 'No ratings yet. Be the first!'}</span>
        ) : (
          <>
            <Stars value={average} /> <strong>{average.toFixed(1)}</strong>
            <span className="muted"> ({count} {count === 1 ? 'review' : 'reviews'})</span>
          </>
        )}
      </p>

      {formArea}
      {/* Kept outside the form, so it still shows if the form goes away */}
      {message && <p className="muted" role="status">{message}</p>}

      <ul className="review-list">
        {reviews.slice(0, RECENT).map((r) => (
          <li key={r.id} className="card review">
            <p>
              <Stars value={r.rating} /> <strong>{r.studentName}</strong>
              <span className="muted small"> · {r.createdAt.toDate().toLocaleDateString()}{r.pending && ' · waiting to sync'}</span>
            </p>
            {r.text && <p>{r.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default RatingsSection

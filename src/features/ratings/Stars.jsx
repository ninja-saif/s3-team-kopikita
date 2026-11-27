// Feature: Ratings and reviews
// Owner: 2416969

// Shows 1–5 stars. Without onChange it is read-only (for averages and reviews).
// With onChange each star is a button, so it also works with the keyboard.
function Stars({ value, onChange }) {
  const filled = Math.round(value)

  if (!onChange) {
    return (
      <span className="stars" aria-label={`${value.toFixed(1)} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (n <= filled ? '★' : '☆')).join('')}
      </span>
    )
  }

  return (
    <span className="stars stars-input" role="group" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= filled ? 'star on' : 'star'}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          aria-pressed={n === value}
          onClick={() => onChange(n)}
        >
          {n <= filled ? '★' : '☆'}
        </button>
      ))}
    </span>
  )
}

export default Stars

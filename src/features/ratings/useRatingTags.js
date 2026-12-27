// Feature: Ratings and reviews
// Owner: 2416969
import { useEffect, useState } from 'react'

// Custom hook: the quick tags for the review form. They are loaded over HTTP (not Firestore),
// so the service worker can cache them (my route in vite.config.js).
export function useRatingTags() {
  const [tags, setTags] = useState([])

  useEffect(() => {
    fetch('/data/ratings.json')
      .then((res) => res.json())
      .then((data) => setTags(data.tags))
      .catch(() => setTags([])) // offline and never loaded before: the form still works without tags
  }, [])

  return tags
}

// Feature: Surplus food share
// Owner: 2411067
import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase.js'

// Custom hook: listens live to the surplus collection with onSnapshot and returns the posts.
// The cleanup function unsubscribes when the page closes, so no listener is left running.
export function useSurplusPosts() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'surplus'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        // A just-written post has no server time yet, so treat it as "now" and keep it on top.
        const time = (p) => p.createdAt?.toMillis?.() ?? Date.now()
        list.sort((a, b) => time(b) - time(a))
        setPosts(list)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
    return unsubscribe
  }, [])

  return { posts, loading, error }
}


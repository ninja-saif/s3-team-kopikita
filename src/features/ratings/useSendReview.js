// Feature: Ratings and reviews
// Owner: 2416969
import { useEffect, useRef, useState } from 'react'

const WAIT = 4000 // ms to wait for the server before we say "it will sync later"

// Custom hook: sends one review write (save or delete) and keeps the message for the student.
// Firestore puts the change on this device first, but its promise only finishes when the server
// answers. Offline that can be hours, so we stop waiting and let Firestore send it later.
export function useSendReview(user, myReview) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const sentHere = useRef(false) // true after a save or delete since this page was opened
  const waiting = useRef(null) // my review, if it was still not synced when the page was opened

  // Returns true if the server accepted the write, false if it refused.
  async function send(write, doneText, laterText) {
    sentHere.current = true
    setBusy(true)
    setMessage('')
    const timer = setTimeout(() => {
      setBusy(false)
      setMessage(laterText)
    }, navigator.onLine ? WAIT : 0)
    try {
      await write
      setMessage(doneText)
      return true
    } catch (err) {
      // For example a security rule said no. Firestore puts the old data back by itself.
      setMessage(`The server refused this change, so it was undone: ${err.message}`)
      return false
    } finally {
      clearTimeout(timer)
      setBusy(false)
    }
  }

  // After a refresh the old promise is gone. So if my review was still waiting when the page
  // opened, look at it again when it stops waiting: if it changed back, the server refused it.
  useEffect(() => {
    if (!user || sentHere.current) {
      waiting.current = null
    } else if (myReview?.pending) {
      waiting.current = myReview
    } else if (waiting.current) {
      const old = waiting.current
      waiting.current = null
      const same = myReview?.rating === old.rating && myReview?.text === old.text
      setMessage(same ? 'Your review is synced. Thank you!' : 'The server refused your offline review, so it was undone.')
    }
  }, [user, myReview])

  return { busy, message, setMessage, send }
}

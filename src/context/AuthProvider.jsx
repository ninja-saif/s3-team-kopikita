import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase.js'
import { AuthContext } from './auth-context.js'

// AuthProvider keeps the signed-in user AND their app role in state and shares them.
// Role lives in Firestore at users/{uid}.role: 'student' (default), 'vendor' or 'admin'.
// New accounts always start as 'student'; only an admin can change a role (see firestore.rules).
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true) // true until we know who is signed in AND their role

  useEffect(() => {
    let unsubscribeProfile = null
    let latest = 0 // ignore results from an older sign-in

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      const mine = ++latest
      if (unsubscribeProfile) {
        unsubscribeProfile()
        unsubscribeProfile = null
      }
      setUser(firebaseUser)

      if (!firebaseUser) {
        setRole(null)
        setLoading(false)
        return
      }

      const ref = doc(db, 'users', firebaseUser.uid)
      try {
        const snap = await getDoc(ref)
        if (!snap.exists()) {
          await setDoc(ref, { email: firebaseUser.email, role: 'student', createdAt: serverTimestamp() })
        }
      } catch (err) {
        console.error('Could not create the user profile:', err)
      }
      if (mine !== latest) return

      // Live listener so a role change (admin makes you a vendor) shows up without logging out.
      unsubscribeProfile = onSnapshot(
        ref,
        (profile) => {
          setRole(profile.data()?.role ?? 'student')
          setLoading(false)
        },
        (err) => {
          console.error('Could not read the user profile:', err)
          setRole('student')
          setLoading(false)
        },
      )
    })

    return () => {
      unsubscribeAuth()
      if (unsubscribeProfile) unsubscribeProfile()
    }
  }, [])

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(credential.user, { displayName: name })
    setUser({ ...credential.user, displayName: name }) // show the name straight away
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider())
  }

  function logout() {
    return signOut(auth)
  }

  const value = { user, role, loading, register, login, loginWithGoogle, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Feature: Surplus food share
// Owner: 2411067
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'

// A vendor posts one leftover item. The fields match the rule in firestore.rules exactly.
export function addPost(shop, { itemName, price, pickupBy }) {
  return addDoc(collection(db, 'surplus'), {
    vendorId: shop.id,
    vendorName: shop.name ?? '',
    itemName,
    price, // 0 means free
    pickupBy,
    status: 'available',
    claimedBy: null,
    createdAt: serverTimestamp(),
  })
}

// A student claims a post. Only status and claimedBy change; the rule blocks anything else.
export function claimPost(postId, uid) {
  return updateDoc(doc(db, 'surplus', postId), { status: 'claimed', claimedBy: uid })
}

// The shop owner removes a post (sold out, picked up, or posted by mistake).
export function removePost(postId) {
  return deleteDoc(doc(db, 'surplus', postId))
}

<!-- Feature: Ratings and reviews -->
<!-- Owner: 2416969 -->
# Ratings and reviews (2416969)

Students give a shop 1–5 stars and a short review. Everyone sees the average and the 5 newest reviews on every vendor page.

| Part | Where |
|---|---|
| Screen | `RatingsSection.jsx` (on `VendorPage`), `ReviewForm.jsx`, `Stars.jsx` |
| Data | `reviews/{vendorId}_{uid}`: vendorId, studentUid, studentName, rating (1–5), text (≤ 300), createdAt (server time). Live list from `useReviews.js` (onSnapshot). |
| Rule | `firestore.rules`, block `// ── Feature: Ratings · owner 2416969 ──` (uses `shopOwner()`) |
| Offline | Firestore's offline cache (`persistentLocalCache`) keeps the reviews on the device. `useSendReview.js` handles a save or delete with no connection |

Who sees what: guests see reviews and a "Log in" link; a signed-in student sees the form (or "Edit your review"); the shop's own vendor sees reviews but no form.

## Offline (v1.1)
- **Page files:** precached by the service worker, so the shop page opens with no network.
- **Reviews:** Firestore keeps the last loaded reviews in IndexedDB, so they still show after an offline refresh.
- **Save, edit or delete offline:** the change shows straight away with "waiting to sync" (a deleted review just disappears) and Firestore sends it when the phone is back online. If the rules refuse it, the change is undone and a message says so.
- **Workbox route:** none. Ratings only talks to Firestore, and Workbox can't cache that live connection (see the note in `vite.config.js`).

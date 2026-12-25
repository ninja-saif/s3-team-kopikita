<!-- Feature: Ratings and reviews -->
<!-- Owner: 2416969 -->
# Ratings and reviews (2416969)

Students give a shop 1–5 stars and a short review. Everyone sees the average and the 5 newest reviews on every vendor page.

| Part | Where |
|---|---|
| Screen | `RatingsSection.jsx` (on `VendorPage`), `ReviewForm.jsx`, `Stars.jsx` |
| Data | `reviews/{vendorId}_{uid}`: vendorId, studentUid, studentName, rating (1–5), text (≤ 300), createdAt (server time). Live list from `useReviews.js` (onSnapshot). |
| Quick tags | `public/data/ratings.json`, loaded by `useRatingTags.js`. A tag is only added to the review text, so there is no extra Firestore field |
| Rule | `firestore.rules`, block `// ── Feature: Ratings · owner 2416969 ──` (uses `shopOwner()`) |
| Offline | Quick tags: Workbox route `ratings-data`. Reviews: Firestore's offline cache. Details below |

Who sees what: guests see reviews and a "Log in" link; a signed-in student sees the form (or "Edit your review"); the shop's own vendor sees reviews but no form.

## Offline (v1.1)
- **Page files:** precached by the service worker, so the shop page opens with no network.
- **Quick tags:** runtime cached by my route in `vite.config.js` (StaleWhileRevalidate, cache `ratings-data`). The saved tags show at once and update in the background.
- **Reviews:** Firestore keeps the last loaded reviews in IndexedDB, not in the service worker. Offline the screen says "Saved copy from your last visit."
- **Save, edit or delete offline:** the change shows straight away and a saved review says "Waiting to send". Firestore sends it when the phone is back online. If the rules refuse it, the change is undone and a message says so.

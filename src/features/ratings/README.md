<!-- Feature: Ratings and reviews -->
<!-- Owner: 2416969 -->
# Ratings and reviews (2416969)

Students give a shop 1–5 stars and a short review. Everyone sees the average and the 5 newest reviews on every vendor page.

| Part | Where |
|---|---|
| Screen | `RatingsSection.jsx` (on `VendorPage`), `ReviewForm.jsx`, `Stars.jsx` |
| Data | `reviews/{vendorId}_{uid}`: vendorId, studentUid, studentName, rating (1–5), text (≤ 300), createdAt (server time). Live list from `useReviews.js` (onSnapshot). |
| Rule | `firestore.rules`, block `// ── Feature: Ratings · owner 2416969 ──` (uses `shopOwner()`) |
| Offline | v1.1, see TODO below |

Who sees what: guests see reviews and a "Log in" link; a signed-in student sees the form (or "Edit your review"); the shop's own vendor sees reviews but no form.

## TODO (Week 12, v1.1): offline
Add a Workbox runtime route so a vendor page and its reviews still show offline (e.g. NetworkFirst for the app shell), and turn on Firestore's offline cache (`persistentLocalCache`) so the last loaded reviews show and a review saved offline is sent when the phone is back online.

# Section 3 · Group 04
KopiKita (CampusEats for IIUM): one app, every member's shop.
Live: https://s3-team-kopikita.web.app

## Members
| Matric  | Role       | Shop                | Feature             | Branch             | Folder                    |
|---------|------------|---------------------|---------------------|--------------------|---------------------------|
| 2415455 | Setup lead | Aizen               | Favourites          | feature-favourites | src/features/favourites   |
| 2416969 | Member     | Kedai Ayam Gunting  | Ratings and reviews | feature-ratings    | src/features/ratings      |
| 2411067 | Member     | Bab Al-Yaman        | Surplus food share  | feature-surplus    | src/features/surplus      |

## Features
| Feature | Problem it solves (who it helps) | Screen / route | Firestore data | Offline strategy |
|---------|----------------------------------|----------------|----------------|------------------|
| Favourites | Students reorder their usual items quickly | /favourites, heart on menu items | users/{uid}/favourites | Firestore offline cache (persistentLocalCache). Seed file /api/vendors.json also cached by favourites-api route |
| Ratings and reviews | Students can't tell which stall is good | /vendor/:id (Ratings section under the menu) | reviews/{shopId_uid} | Quick tags: StaleWhileRevalidate. Reviews: Firestore cache, offline changes sent later |
| Surplus food share | Food left at closing time is wasted | /surplus (vendor form + claim list) | surplus | Posts and menu: Firestore cache. Pickup presets: StaleWhileRevalidate. Posting and claiming need a connection |

## Offline behaviour (v1.1)
| What | Handled by | Strategy / behaviour | Owner |
|---|---|---|---|
| Favourites list | Firestore cache | Saved copy shows offline | 2415455 |
| Seed data file (/api/vendors.json) | favourites-api | StaleWhileRevalidate (used by the admin seed page) | 2415455 |
| Ratings tags | ratings-data | StaleWhileRevalidate | 2416969 |
| Ratings screen | Firestore cache | Saved copy, reviews queued | 2416969 |
| Surplus pickup presets | surplus-presets | StaleWhileRevalidate | 2411067 |
| Surplus screen | Firestore cache | Saved copy of posts; posting and claiming show an offline message | 2411067 |

## Run it
1. git clone https://github.com/ninja-saif/s3-team-kopikita.git && cd s3-team-kopikita
2. npm install
3. Create .env.local with the VITE_FIREBASE_* keys (from the group chat, never on GitHub)
4. npm run dev

## Add your shop
Branch shop-<matric>, add your shop and menu to public/api/vendors.json (every id starts with your matric), open a pull request. After it is merged the Setup lead seeds it at /seed.

## Test accounts (for the demo; passwords shared privately)
| Role    | Email                                                    |
|---------|----------------------------------------------------------|
| Admin   | testacc@gmail.com                                        |
| Vendor  | aizenowner@gmail.com (Aizen). Other vendor accounts are shared privately with the lecturer |
| Student | guestaccsaif@gmail.com                                   |

## Tech
React 19 + Vite · React Router · Context API · Firebase Auth, Firestore, Hosting · vite-plugin-pwa (Workbox, from v1.1)

## Releases
- v1.0: every shop + every feature (screen, data, rule)
- v1.1: installable, every feature works offline

## AI use
See AI_USAGE.md (each member logs their own entries under their matric).

<!-- Matric numbers and test emails only: no names, phone numbers, real emails or passwords. -->
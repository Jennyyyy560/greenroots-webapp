# GreenRoots Melbourne

A Vue 3 web app for a not-for-profit urban greening group in Melbourne's west. Volunteers can find tree-planting sessions, book them, and track their hours. Admins manage the tree inventory and volunteer records.

- **Live site:** https://greenroots-webapp.pages.dev
- **Unit:** FIT5032 Internet Applications Development, Assessment 3 (BR D, E, F)

## Tech stack

| Layer | Tools |
| --- | --- |
| Front end | Vue 3 (`<script setup>`), Vue Router, Pinia, Bootstrap 5, Vite |
| Charts and maps | Chart.js 4, Mapbox |
| Back end | Firebase Authentication, Cloud Firestore, Cloud Functions v2 (Node 22, region `australia-southeast2`) |
| Hosting | Cloudflare Pages (front end, deploys on every push to GitHub), Firebase (functions, Firestore rules) |

## Main features

- Role-based accounts (volunteer / admin) with route guards
- Interactive tables with sorting, search and pagination, plus CSV / Excel / PDF export
- Green space map with search and directions
- Volunteer confirmation emails sent from a Cloud Function
- Accessibility: WCAG 2.1 AA, keyboard navigation, labelled charts and forms

### BR F.1 innovation features

| Feature | Where to find it | Code |
| --- | --- | --- |
| Interactive Charts | About ▾ > Our Impact (`/impact`) | `src/views/ImpactView.vue`, `src/components/BarChart.vue` |
| Booking Calendar | Get Involved (`/get-involved`) | `src/components/BookingCalendar.vue`, `functions/booking.js`, `functions/sessions.js` |
| Offline Support | Any page after the first visit (production build only) | `public/sw.js`, `src/components/OfflineBanner.vue` |
| Open API | Footer > Open Data API (`/open-data`) | `functions/openApi.js`, `src/views/OpenDataView.vue` |

## Cloud Functions

| Function | Type | Purpose |
| --- | --- | --- |
| `getImpactStats` | callable | Summary numbers for the Impact page |
| `setUserRole` | callable | Admins change a user's role |
| `sendVolunteerConfirmation` | callable | Sends the sign-up confirmation email |
| `getSessions` | callable | Sessions with spots left and status |
| `bookSession` / `cancelBooking` | callable | Book or cancel a session (Firestore transaction) |
| `openApi` | HTTP | Public read-only REST API (`/v1/impact`, `/v1/trees`, `/v1/sessions`) |

## Running locally

Requirements: Node.js 22 and npm.

1. Install dependencies for the app and the functions:

   ```sh
   npm install
   cd functions && npm install && cd ..
   ```

2. Copy `.env.example` to `.env.local` and fill in your own Firebase project values and Mapbox token. Real keys are not included in this repository.

3. Start the dev server:

   ```sh
   npm run dev
   ```

4. To test offline support, use a production build, because the service worker is only registered in production:

   ```sh
   npm run build
   npm run preview
   ```

### Deploying the back end

```sh
firebase deploy --only functions,firestore:rules
```

The email function needs two secrets, `GMAIL_USER` and `GMAIL_APP_PASSWORD`, set with `firebase functions:secrets:set`.

## Project structure

```
src/
  components/   Reusable UI (NavBar, BarChart, BookingCalendar, DataTable, GreenSpaceMap, ExportMenu, ...)
  views/        One file per page
  stores/       Pinia stores (auth, ratings)
  router/       Routes and auth/role guards
  composables/  useOnlineStatus
  utils/        Exporters and booking API helpers
functions/      Firebase Cloud Functions
public/
  data/         JSON data (trees, green spaces, programs, volunteer hours)
  sw.js         Service worker
firestore.rules Firestore security rules
```

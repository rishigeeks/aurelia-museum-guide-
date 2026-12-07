# Aurelia Interactive Museum Guide (Next.js + React, JavaScript Only)

A simple, presentation-ready museum guide built strictly within the **INT252 (Web App Development with ReactJS)** and **INT257 (Modern Web Application Development with Next.js)** syllabi using **JavaScript only** (no TypeScript).

## Features
- **Smartphone Camera Scanner (`/scan`)**: Uses the browser `getUserMedia` camera API via a custom `useCamera` hook (`useEffect` stream cleanup), optional `BarcodeDetector` QR scanning, exhibit plaque code lookup (`EX-101` to `EX-105`), and one-tap Demo Targets for presentations.
- **Interactive Exhibit Guide (`/exhibits/[id]`)**:
  - Historical explanations, artifact highlights, and timeline
  - Spoken Audio Narration Guide (`useSpeechGuide` custom hook using Web Speech API) + transcript
  - Optional 3D Reconstruction (`Exhibit3DViewer`) lazy-loaded with `next/dynamic`
  - Visitor Notes form validated with **Zod** and saved via a **Next.js Server Action**
- **Collection Directory (`/exhibits`)**: Filter by era and search exhibits using `useMemo` and `useCallback`.
- **Personal Tour (`/tour`)**: Global state managed with **Zustand** (`localStorage` persistence) for bookmarks and visited progress.
- **Protected Curator Portal (`/curator` & `/login`)**: Cookie-based session authentication, Zod validation, and REST Route Handlers (`/api/exhibits`, `/api/exhibits/[id]`) to add or remove supported exhibits.
- **Accessibility Toggle**: Global text size preference managed with React **Context API** (`useContext`).

## Running Locally
```bash
cd museum-guide
npm install
npm run dev
```
Open `http://localhost:3000`.

- **Curator Login**: `curator@museum.edu` / `curator123` (configured in `.env.local`)
- **Sample Exhibit Codes**: `EX-101` through `EX-105`

## Syllabus Mapping (For Presentation)
| Syllabus Topic | Implementation |
| --- | --- |
| INT252 Unit I: ES6+ & Immutability | `lib/utils.js` (arrow functions, destructuring, `.map`, `.filter`, spread) |
| INT252 Unit II: Components & Tailwind CSS | `components/Navbar.jsx`, `components/ExhibitCard.jsx` |
| INT252 Unit III: Hooks, Cleanup, Memo, Context | `hooks/useCamera.js`, `hooks/useSpeechGuide.js`, `components/ExhibitCatalogClient.jsx`, `context/AccessibilityContext.jsx` |
| INT252 Unit IV: Controlled Forms & Zod | `schemas/exhibitSchema.js`, `components/ExhibitDetailClient.jsx`, `app/login/page.js` |
| INT252 Unit V: Fetch API & States | `app/tour/page.js`, `components/CameraScanner.jsx` |
| INT252 Unit VI: Zustand Global State | `store/useTourStore.js` |
| INT257 Unit I: App Router, Dynamic Routes, Loading/Error | `app/layout.js`, `app/exhibits/[id]/page.js`, `app/loading.js`, `app/error.js` |
| INT257 Unit II: Server & Client Components, Revalidation | `app/page.js`, `app/exhibits/page.js`, `app/actions.js` |
| INT257 Unit III: Route Handlers & Server Actions | `app/api/exhibits/route.js`, `app/api/exhibits/[id]/route.js`, `app/actions.js` |
| INT257 Unit IV: Auth, Protected Routes, Env Vars | `lib/auth.js`, `app/curator/page.js`, `.env.local` |
| INT257 Unit V: `next/image`, Metadata API, Lazy Loading | `app/exhibits/[id]/page.js`, `components/ExhibitDetailClient.jsx` (`next/dynamic`) |

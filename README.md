# Aurelia — Interactive Museum Guide

A mobile-first web companion for museum visitors. Point a smartphone camera at supported exhibits to unlock historical context, timelines, spoken audio narration, visitor reflections, and interactive 3D reconstructions.

Built with **Next.js (App Router)**, **React**, **JavaScript**, **Tailwind CSS**, **Zustand**, and **Zod**.

---

## Features

- **Smartphone Camera Scanner (`/scan`)**
  - Live rear-camera viewfinder powered by the browser `getUserMedia` API with automatic stream cleanup.
  - Supports native `BarcodeDetector` QR scanning when available, quick exhibit plaque code lookup (`EX-101` – `EX-105`), and interactive target selection.
- **Interactive Exhibit Guide (`/exhibits/[id]`)**
  - **History & Timeline:** Rich historical background, key artifact highlights, and chronological milestones.
  - **Audio Narration:** Spoken audio guide powered by the Web Speech API with a toggleable transcript.
  - **3D Reconstruction:** Lazy-loaded interactive `<canvas>` 3D wireframe viewer with pointer drag-to-rotate, zoom controls, and auto-spin.
  - **Visitor Notes:** Validated feedback form backed by Next.js Server Actions.
- **Exhibit Directory (`/exhibits`)**
  - Instant search by title, origin, or exhibit code, combined with historical era filters.
- **Personal Tour Tracker (`/tour`)**
  - Bookmark exhibits and track tour completion progress across sessions using `localStorage`-persisted state.
- **Accessible Reading Mode**
  - Global text-size toggle (`A+` / `A-`) available in the navigation bar.
- **Curator Admin Portal (`/curator`)**
  - Cookie-authenticated dashboard allowing curators to publish new supported exhibits or remove existing ones via REST API routes.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Server Components, Route Handlers, Server Actions)
- **UI & Styling:** React 19, Tailwind CSS
- **State Management:** Zustand (persisted tour state) & React Context API (accessibility settings)
- **Validation:** Zod
- **Language:** JavaScript (ES6+)

---

## Project Structure

```text
museum-guide/
├── app/
│   ├── api/                # REST Route Handlers (exhibits & curator auth)
│   ├── curator/            # Protected curator dashboard
│   ├── exhibits/[id]/      # Dynamic exhibit guide & 3D view
│   ├── login/              # Curator sign-in page
│   ├── scan/               # Smartphone camera scanner
│   ├── tour/               # Saved bookmarks & visit progress
│   ├── actions.js          # Next.js Server Actions
│   └── page.js             # Museum home page
├── components/             # Reusable UI, 3D viewer, audio & camera components
├── context/                # Accessibility Context provider
├── data/                   # Exhibit catalog & visitor notes JSON store
├── hooks/                  # Custom hooks (useCamera, useSpeechGuide)
├── lib/                    # Auth helpers, data store & pure utilities
├── public/images/exhibits/ # Exhibit SVG illustrations
├── schemas/                # Zod validation schemas
└── store/                  # Zustand global tour store
```

---

## Getting Started

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/rishigeeks/aurelia-museum-guide-.git
   cd aurelia-museum-guide-
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` (or customize the values):
   ```env
   NEXT_PUBLIC_MUSEUM_NAME=Aurelia Interactive Museum Guide
   CURATOR_EMAIL=curator@museum.edu
   CURATOR_PASSWORD=curator123
   SESSION_SECRET=aurelia-museum-session-key
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Demo Reference

- **Supported Exhibit Codes:** `EX-101`, `EX-102`, `EX-103`, `EX-104`, `EX-105`
- **Curator Login (`/login`):** `curator@museum.edu` / `curator123`

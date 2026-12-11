# TRACE-TEX — Textile Intelligence

**TRACE-TEX** is a sustainable textile waste identification, traceability, and recovery web application built with **React 19** and **Vite 6**. It presents an editorial, calm aesthetic grounded in warm ivory, sage, moss, and forest tones (`Instrument Serif` + `DM Sans`) and supports the full front-end workflow from story-driven discovery to textile batch registration and monitoring.

---

## Features

### 1. Home (`/`)
- Full-viewport video hero introducing the TRACE-TEX mission (*"Every Fabric Has a Next Life."*).
- Scroll-reactive **Textile Journey** (`01 / 05` – `05 / 05`) tracking discarded textiles through collection, identification, sorting, and circular recovery.

### 2. Textile Intelligence Dashboard (`/dashboard`)
- **Overview Metrics (`01 / TEXTILE INTELLIGENCE`)**: Displays total registered textile weight, batch count, batches awaiting verification, and recovery-matched batches.
- **Recent Material Records (`02 / RECENT MATERIAL RECORDS`)**: Responsive searchable and filterable records table (`All`, `Provisional`, `Needs verification`, `Review required`, `Verified`) with an accessible **View record** detail modal showing metadata, observation notes, and batch imagery.
- **Material Composition (`03 / MATERIAL COMPOSITION`)**: Visual proportion breakdown across textile streams (`Cotton-like`, `Polyester-like`, `Wool-like`, `Nylon-like`, `Other / unknown`).
- **Recovery Progress (`04 / RECOVERY PROGRESS`)**: Stage-by-stage operational progress timeline from verification intake to circular processing.
- **Material Stream Visuals (`05 / MATERIAL STREAM VISUALS`)**: Editorial photography gallery highlighting each recovery stage.

### 3. Upload Textile (`/upload-textile`)
- **Live Camera Capture & File Upload (`01 / TEXTILE IMAGE`)**:
  - Live browser camera viewfinder (`getUserMedia`) with frame guides, front/rear camera toggle, and photo capture (`JPG` conversion), plus a native device camera picker fallback.
  - Drag-and-drop zone and file browser validating `JPG`, `JPEG`, `PNG`, and `WEBP` files up to `10 MB`, with replace and remove controls.
- **Material Characteristics Form (`02 / MATERIAL DETAILS`)**:
  - Required and validated fields for batch name, textile source, estimated weight (`kg`), user-provided known fibre type, material condition, collection date, and optional observation notes.
- **Live Record Preview (`03 / RECORD PREVIEW`)**:
  - Sticky live summary updating in real time alongside an **Identification Notice** clarifying that visual predictions are an initial assessment rather than chemical fibre verification.

---

## Tech Stack

- **Framework**: React `^19.0.0`, React DOM `^19.0.0`
- **Build Tool**: Vite `^6.0.0` with `@vitejs/plugin-react`
- **Styling**: Plain CSS with custom properties (`src/styles/global.css`), `Instrument Serif` & `DM Sans` via Google Fonts

---

## Project Structure

```text
TRACE-TEX/
├── public/
│   ├── images/
│   │   ├── editorial/              # Warm editorial textile photography
│   │   └── journey/                # Stage imagery for Textile Journey & Dashboard
│   └── videos/
│       └── hero-demo.mp4           # Home hero background video
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── BatchTable.jsx      # Searchable, filterable material records table
│   │   │   ├── MaterialDistribution.jsx
│   │   │   └── MetricItem.jsx
│   │   ├── upload/
│   │   │   ├── MaterialForm.jsx    # Textile metadata form fields
│   │   │   ├── TextileDropzone.jsx # Drag-and-drop, file picker & live camera capture
│   │   │   └── TextilePreview.jsx  # Sticky live batch summary & AI notice
│   │   ├── Hero.jsx
│   │   ├── Navbar.jsx
│   │   └── TextileJourney.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx & Dashboard.css
│   │   └── UploadTextile.jsx & UploadTextile.css
│   ├── services/
│   │   └── textileApi.js           # API client + local demonstration mode store
│   ├── styles/
│   │   ├── global.css              # Design tokens, typography & base layout rules
│   │   ├── hero.css
│   │   ├── journey.css
│   │   └── navbar.css
│   ├── App.jsx                     # History API routing (/, /dashboard, /upload-textile)
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation & Local Development

```bash
git clone https://github.com/ANUPAMA-JA29/TRACE-TEX.git
cd TRACE-TEX
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Production Build & Preview

```bash
npm run build
npm run preview
```

---

## Backend Integration & Demonstration Mode

By default, **TRACE-TEX** runs in **Local Demonstration Mode** (`src/services/textileApi.js`) with clearly labelled sample records and `localStorage` persistence so new textile batches submitted on `/upload-textile` immediately appear on `/dashboard`.

To connect a live backend API, set `VITE_API_BASE_URL` in a `.env` file:

```env
VITE_API_BASE_URL=https://your-api-domain.example
```

When configured, `textileApi.js` sends requests to:
- `GET ${VITE_API_BASE_URL}/api/textiles/dashboard`
- `POST ${VITE_API_BASE_URL}/api/textiles` (multipart `FormData` with batch fields and `image`)

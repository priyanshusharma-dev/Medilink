# MediLink 🏥 AI Healthcare Copilot for Frontline Workers

**MediLink** is an offline-first, voice-powered AI healthcare co-pilot engineered for frontline health workers (ASHA/ANMs). It enables seamless patient triage, multilingual voice-to-structured clinical intake, AI image diagnosis (Groq Vision), offline synchronization via IndexedDB, ABDM integration, and real-time supervisor analytics.

---

## 🌟 Key Features

- 🎙️ **Voice-to-Record Intake**: Speak patient symptoms in local Indian languages (Hindi, Bengali, Tamil, Telugu, Marathi, English) and automatically generate structured clinical records (Vitals, Chief Complaints, Recommended Actions).
- ⚡ **Dual Triage Engine**:
  - **Online Mode**: Deep AI parsing and clinical assessment using Groq LLM API.
  - **Offline Mode**: Zero-latency, rule-based medical decision matrix running locally inside the browser.
- 💾 **Offline-First IndexedDB Storage**: Powered by Dexie.js. Frontline workers can record visits, perform triage, and store data in remote rural areas without internet access.
- 🔄 **Automatic Queue Sync**: Background sync engine automatically syncs pending offline visits as soon as connectivity is restored.
- 👁️ **Groq Vision Image Analysis**: Instant AI assessment of patient rash, wound, or skin condition images.
- 📊 **Supervisor Analytics Dashboard**: Comprehensive dashboard tracking triage distribution, high-alert flags, worker activity, and field statistics.
- 🆔 **ABDM QR / ABHA Card Scanner**: Quick scan support for Ayushman Bharat Digital Mission patient IDs.
- 🏆 **Incentive & SMS Tracker**: Field worker incentive tracker and automated patient SMS log overview.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts
- **Database**: Dexie.js (IndexedDB wrapper)
- **AI Engine**: Groq SDK (`llama-3.3-70b-versatile`, `meta-llama/llama-4-scout-17b-16e-instruct`)
- **Backend API**: Next.js App Router API Routes (`/api/analyze-image`, `/api/voice-to-record`)

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+ installed
- NPM or PNPM

### 2. Installation

```bash
git clone https://github.com/priyanshusharma-dev/Medilink.git
cd Medilink
npm install
```

### 3. Environment Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Add your Groq API key inside `.env.local`:

```env
GROQ_API_KEY=your_groq_api_key_here
```

*(Note: If no API key is provided, MediLink automatically falls back to the deterministic offline triage engine so frontline workers can operate without interruptions.)*

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Production Build

```bash
npm run build
```

---

## 🛡️ Privacy & Security

- **No Data Leakage**: All local environment files (`.env.local`) and build artifacts are strictly ignored in `.gitignore`.
- **Offline Data Sovereignty**: Patient records are stored locally in the browser's IndexedDB and only synced over secure HTTPS endpoints.

---

## 📜 License

MIT License. Developed for frontline healthcare empowerment.

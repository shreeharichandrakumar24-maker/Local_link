# LocalLink 🏘️

> **Empowering Communities, One Skill at a Time**  
> A skill exchange platform connecting local skilled workers (carpenters, plumbers, maids, electricians, etc.) with people who need their services.

### 🔗 Live Demo

**Try it now:** [https://breaking-bugs.web.app/](https://breaking-bugs.web.app/)

> Hosted on Firebase Hosting — create an account or sign in with Google to explore the platform.

## 🌟 Core Features

### 1. 📱 SMS Registration (No Smartphone Needed!)
- Register as a service provider via simple SMS text messages
- Format: `register#name#skill#location#price`
- Works on any basic button phone — no app or internet required
- Providers registered via SMS appear in the app's skill listings

### 2. 💰 Skill Credit System
- **Earn credits** by completing jobs — more ⭐ ratings = more credits
  - 5 stars = 10 credits
  - 4 stars = 8 credits
  - 3 stars = 6 credits
  - 2 stars = 4 credits
  - 1 star = 2 credits
- **Spend credits** to hire other providers (e.g., 30 credits + ₹700)
- 50 credit signup bonus for new users
- Full transaction history with real-time updates

### 3. 🗺️ GPS & Location
- Auto-detect your city using browser geolocation
- Search for nearby providers (within 20km radius)
- Interactive map view with OpenStreetMap/Leaflet
- Haversine distance calculation for "Near Me" feature

### 4. 👥 Dual Roles: Seeker & Provider
- **Seeker**: Browse skills, book providers, rate & pay with credits
- **Provider**: Post services, accept bookings, earn credits
- **Both**: Do everything — offer services AND hire others

### 5. 📋 Full Booking Workflow
1. Seeker requests a booking (date + description)
2. Provider receives notification and accepts/declines
3. Job is created and tracked
4. Seeker marks job as completed
5. Seeker rates provider (1-5 stars)
6. Provider earns credits based on rating

### 6. 💬 Real-time Chat
- In-app messaging between seekers and providers
- Powered by Firebase Firestore real-time listeners

### 7. 🔔 Push Notifications
- Firebase Cloud Messaging (FCM) integration
- Receive booking requests and updates

## 🏗️ Tech Stack

### Frontend (pocket-skill-exchange-main/)
- **React 18** with TypeScript
- **Vite** — Fast build tool
- **Tailwind CSS** — Utility-first styling
- **shadcn/ui** — Beautiful component library
- **Firebase** — Auth, Firestore, Cloud Messaging
- **React Router** — Client-side routing
- **React Query** — Server state management
- **Leaflet / React-Leaflet** — Interactive maps
- **Zod** — Schema validation
- **Sonner** — Toast notifications

### SMS Server (sms-server/)
- **Node.js** with Express
- **Firebase Admin SDK** — Server-side Firestore access
- **body-parser** — Request parsing

## 📁 Project Structure

```
Local_link/
├── pocket-skill-exchange-main/   # Main React frontend
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   │   ├── ui/              # shadcn/ui components
│   │   │   ├── ChatModal.tsx     # Real-time messaging
│   │   │   ├── MapView.tsx       # Leaflet map integration
│   │   │   ├── Navbar.tsx        # Navigation bar
│   │   │   ├── PayWithCreditsModal.tsx  # Credit payments
│   │   │   ├── RatingStars.tsx   # Star rating component
│   │   │   ├── ReviewCard.tsx    # Review display
│   │   │   └── SkillCard.tsx     # Skill listing card
│   │   ├── config/               # Firebase configuration
│   │   ├── context/              # React context (Auth)
│   │   ├── data/                 # Types & mock data
│   │   ├── hooks/                # Custom React hooks
│   │   ├── lib/                  # Utility functions
│   │   ├── pages/                # Route pages
│   │   │   ├── Login.tsx         # Email + Google login
│   │   │   ├── Register.tsx      # Account creation
│   │   │   ├── Dashboard.tsx     # Home dashboard
│   │   │   ├── SearchSkills.tsx  # Skill search + Near Me
│   │   │   ├── SkillDetails.tsx  # Skill detail + booking
│   │   │   ├── Profile.tsx       # User profile + bookings
│   │   │   ├── PostSkill.tsx     # Post a new skill
│   │   │   ├── Wallet.tsx        # Credit wallet
│   │   │   └── CompleteProfile.tsx  # Profile completion
│   │   ├── services/             # Business logic
│   │   │   ├── bookingService.ts # Booking workflow
│   │   │   └── creditService.ts  # Credit transactions
│   │   └── test/                 # Test files
│   ├── public/                   # Static assets
│   └── package.json
│
├── sms-server/                   # SMS webhook server
│   ├── server.js                 # Express server
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Firebase project (for Auth + Firestore)

### Frontend Setup

```bash
cd pocket-skill-exchange-main
npm install
npm run dev
```

The app will start on `http://localhost:8080`.

### SMS Server Setup

```bash
cd sms-server
npm install

# Place your Firebase serviceAccountKey.json in this directory
# NEVER commit this file to git!
npm start
```

The SMS server runs on `http://localhost:3000`.

### Firebase Setup

1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Enable Authentication (Email/Password + Google)
3. Create Firestore Database
4. Enable Cloud Messaging
5. Update `src/config/firebaseConfig.ts` with your Firebase config
6. Update `sms-server/serviceAccountKey.json` with your service account key

## 📱 SMS Registration Format

For providers using basic button phones:

```
register#YourName#YourSkill#YourLocation#PricePerHour
```

**Example:**
```
register#Rajesh Kumar#Plumbing#Mumbai#500
```

This will automatically create a skill listing visible to all users in the app.

## 🎯 How the Credit System Works

```
┌─────────────┐     completes job     ┌──────────────┐
│   Seeker    │ ────────────────────▶ │   Provider   │
│  (Customer) │                        │   (Worker)   │
└─────────────┘                        └──────────────┘
       │                                      │
       │ rates 1-5 stars                      │ earns 2-10 credits
       ▼                                      ▼
  ┌─────────┐                          ┌──────────────┐
  │  Reviews │                         │   Wallet     │
  └─────────┘                          └──────────────┘
                                              │
                                    uses credits to
                                    hire other providers
                                              ▼
                                    ┌──────────────────┐
                                    │  Skill Exchange  │
                                    │   (Circular)     │
                                    └──────────────────┘
```

## 🌍 SDG Alignment

This project aligns with **UN Sustainable Development Goal 1: No Poverty** by:
- Connecting informal sector workers with customers
- Building local micro-economies through skill exchange
- Enabling financial inclusion for workers without smartphones
- Creating transparent rating and payment systems

## 📄 License

MIT License

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

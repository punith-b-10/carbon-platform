# 🌿 EcoTrack — Carbon Footprint Awareness Platform

A production-ready full-stack web application that helps individuals understand, track, and reduce their carbon footprint through gamification, AI-style recommendations, and educational content.

---

## 🚀 Live Demo

- **Frontend**: [https://ecotrack.vercel.app](https://ecotrack.vercel.app)
- **Backend API**: [https://ecotrack-api.onrender.com](https://ecotrack-api.onrender.com)

---

## 🏗️ Architecture

```
carbon-platform/
├── backend/          # Node.js + Express + TypeScript + SQLite
├── frontend/         # React 19 + TypeScript + Vite + Tailwind
└── .github/          # GitHub Actions CI/CD workflows
```


---

## 🛠️ Tech Stack

### Frontend
- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS** + **Shadcn/UI**
- **React Router v6** for navigation
- **Recharts** for data visualization
- **Zod** for client-side validation

### Backend
- **Node.js** + **Express** + **TypeScript**
- **SQLite** via `better-sqlite3`
- **JWT** authentication
- **bcrypt** for password hashing
- **Helmet** + **express-rate-limit** for security
- **Zod** for request validation

### Testing
- **Vitest** + **React Testing Library** (frontend)
- **Supertest** + **Vitest** (backend)

---

## ⚡ Getting Started

### Prerequisites
- Node.js 20+
- npm 10+

### 1. Clone the repository
```bash
git clone https://github.com/your-org/carbon-platform.git
cd carbon-platform
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your values
npm install
npm run db:migrate
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Edit .env with your values
npm install
npm run dev
```

---

## 🔐 Environment Variables

### Backend (`backend/.env`)
```env
NODE_ENV=development
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
DATABASE_URL=./data/ecotrack.db
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3001
VITE_APP_NAME=EcoTrack
```

---

## 🧪 Running Tests

### Backend
```bash
cd backend
npm run test          # Run all tests
npm run test:coverage # With coverage report
```

### Frontend
```bash
cd frontend
npm run test          # Run all tests
npm run test:coverage # With coverage report
```

---

## 📦 Building for Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Output in dist/
```

---

## 🚀 Deployment

### Frontend → Vercel
1. Connect GitHub repo to Vercel
2. Set root directory to `frontend`
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push to `main`

### Backend → Render
1. Create new Web Service on Render
2. Connect GitHub repo
3. Set root directory to `backend`
4. Build command: `npm install && npm run build`
5. Start command: `npm start`
6. Add environment variables in Render dashboard

---

## 🔒 Security Features

- JWT authentication with secure token storage
- Password hashing with bcrypt (12 rounds)
- Zod schema validation on all inputs
- XSS protection via Helmet
- CORS configuration
- Rate limiting on all endpoints
- SQL injection prevention via parameterized queries
- Secure HTTP headers
- No secrets in codebase

---

## ♿ Accessibility

- WCAG 2.1 AA compliant
- Full keyboard navigation
- Screen reader support with ARIA labels
- Semantic HTML5 structure
- Color contrast ratios ≥ 4.5:1
- Focus management
- Reduced motion support

---

## 🎮 Gamification

| Badge | Requirement |
|-------|-------------|
| 🌱 Green Beginner | First carbon log |
| 🌍 Eco Explorer | 7-day streak |
| 💚 Carbon Saver | 10% reduction achieved |
| ⚡ Eco Warrior | 30-day streak |
| 🌟 Planet Protector | 25% reduction achieved |

---

## 📊 Carbon Calculator Categories

| Category | Activities |
|----------|------------|
| 🚗 Transportation | Car, Bike, Bus, Train, Flight |
| ⚡ Energy | Electricity, LPG, Gas |
| 🥗 Food | Vegan, Vegetarian, Mixed, Meat-heavy |
| 🛍️ Shopping | Clothing, Electronics, General |

---

## 📄 License

MIT

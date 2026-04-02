# IronLog — Workout Tracker

A full-stack workout tracking app built with React, Node.js/Express, PostgreSQL (Supabase), and Prisma ORM.

**Features:**
- JWT authentication (register / login)
- Log workouts with exercises, sets, reps, weight
- Automatic PR detection on every save
- Progress charts: strength curve, volume, weekly frequency
- Personal records table
- Searchable exercise library with muscle group filter

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, React Router v6 |
| Backend | Node.js, Express, Prisma ORM |
| Database | PostgreSQL via Supabase |
| Auth | JWT + bcrypt |
| Deploy | Vercel (client) + Render (server) |

---

## Local Development

### Prerequisites
- Node.js ≥ 18
- A PostgreSQL database (local or Supabase)

### 1. Clone & install

```bash
git clone <your-repo-url>
cd workout-tracker
npm run install:all
```

### 2. Configure environment variables

**Server** — copy and fill in `server/.env.example`:
```bash
cp server/.env.example server/.env
```

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
JWT_SECRET="change-this-to-a-long-random-string"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:5173"
NODE_ENV="development"
```

**Client** — copy and fill in `client/.env.example`:
```bash
cp client/.env.example client/.env
```

```env
VITE_API_URL=http://localhost:5000
```

### 3. Run database migrations and seed

```bash
npm run prisma:migrate    # creates tables
npm run prisma:seed       # loads 20 starter exercises
```

### 4. Start dev servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Prisma Studio: `npm run prisma:studio` (inside `/server`)

---

## Deployment

### Database — Supabase

1. Go to [supabase.com](https://supabase.com) → New project
2. Copy the **Connection string** (URI format) from **Project Settings → Database**
3. Use it as `DATABASE_URL` in your environment variables
4. Run migrations against production:
   ```bash
   cd server
   DATABASE_URL="<supabase-url>" npx prisma migrate deploy
   DATABASE_URL="<supabase-url>" node prisma/seed.js
   ```

### Backend — Render

1. Push your code to GitHub
2. New Web Service on [render.com](https://render.com) → connect your repo
3. Configure:
   - **Root directory:** `server`
   - **Build command:** `npm install && npx prisma generate`
   - **Start command:** `node index.js`
4. Add environment variables:
   ```
   DATABASE_URL=<supabase-connection-string>
   JWT_SECRET=<your-secret>
   JWT_EXPIRES_IN=7d
   CLIENT_URL=https://your-app.vercel.app
   NODE_ENV=production
   PORT=5000
   ```
5. Deploy — note your Render service URL (e.g. `https://ironlog-api.onrender.com`)

### Frontend — Vercel

1. New project on [vercel.com](https://vercel.com) → import your GitHub repo
2. Configure:
   - **Framework preset:** Vite
   - **Root directory:** `client`
3. Add environment variable:
   ```
   VITE_API_URL=https://ironlog-api.onrender.com
   ```
4. Deploy

---

## API Reference

### Auth
| Method | Path | Body | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | `{name, email, password}` | — |
| POST | `/api/auth/login` | `{email, password}` | — |
| GET | `/api/auth/me` | — | ✓ |

### Workouts
| Method | Path | Notes |
|---|---|---|
| GET | `/api/workouts` | `?limit=20&offset=0` |
| POST | `/api/workouts` | Auto-detects PRs on save |
| GET | `/api/workouts/:id` | — |
| DELETE | `/api/workouts/:id` | — |
| GET | `/api/workouts/stats/dashboard` | Stats + last 5 workouts |

### Exercises
| Method | Path | Notes |
|---|---|---|
| GET | `/api/exercises` | `?search=bench&muscleGroup=chest` |
| GET | `/api/exercises/:id` | — |
| POST | `/api/exercises` | `{name, muscleGroup, equipmentType}` |

### Progress
| Method | Path | Notes |
|---|---|---|
| GET | `/api/progress/exercise/:exerciseId` | Max weight per session |
| GET | `/api/progress/volume` | Total volume per session |
| GET | `/api/progress/weekly` | Workouts per week, last 12 weeks |

### Personal Records
| Method | Path |
|---|---|
| GET | `/api/records` |
| GET | `/api/records/:exerciseId` |

---

## Project Structure

```
workout-tracker/
├── client/                     # React frontend (Vite)
│   ├── src/
│   │   ├── api/                # Axios API calls
│   │   ├── components/         # Reusable UI components
│   │   ├── context/            # AuthContext
│   │   ├── hooks/              # useWorkouts, useExercises
│   │   ├── pages/              # Route-level pages
│   │   └── utils/              # Formatters
│   ├── index.html
│   ├── vite.config.js
│   └── tailwind.config.js
├── server/                     # Express backend
│   ├── controllers/            # Business logic
│   ├── middleware/             # JWT auth middleware
│   ├── prisma/
│   │   ├── schema.prisma       # DB schema
│   │   └── seed.js             # 20 starter exercises
│   ├── routes/                 # API routes
│   ├── utils/                  # JWT helpers
│   └── index.js                # App entry point
├── package.json                # Root scripts (concurrently)
└── README.md
```

---

## License

MIT

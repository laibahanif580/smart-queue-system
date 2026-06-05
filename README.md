# 🎟️ SmartQueue — Virtual Queue Management System

A full-stack MERN application for managing virtual queues. Perfect for barbershops, clinics, cafes, offices, and any service-based business.

![SmartQueue Banner](https://via.placeholder.com/900x300/cdb4db/ffffff?text=SmartQueue+%E2%80%94+Virtual+Queue+Management)

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| UI Library | Lucide React + React Hot Toast |

---

## 📁 Project Structure

```
smart-queue/
├── client/                   # React Frontend (Vite)
│   ├── src/
│   │   ├── components/       # Navbar, ProtectedRoute
│   │   ├── context/          # AuthContext (JWT state)
│   │   ├── pages/            # Landing, Login, Register, Dashboards, LiveView
│   │   └── utils/            # Axios API instance
│   ├── .env.example
│   └── vite.config.js
│
├── server/                   # Node.js + Express Backend
│   ├── config/               # MongoDB connection
│   ├── middleware/            # Auth + Admin middleware
│   ├── models/               # User, Queue mongoose models
│   ├── routes/               # auth.js, queue.js
│   ├── index.js              # Express entry point
│   └── .env.example
│
├── package.json              # Root monorepo scripts
└── README.md
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free) or local MongoDB

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/smart-queue.git
cd smart-queue
```

### 2. Install all dependencies
```bash
npm run install:all
# OR manually:
cd server && npm install
cd ../client && npm install
```

### 3. Configure environment variables

**Server** (`server/.env`):
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/smart-queue
JWT_SECRET=your_super_secret_key_here
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Client** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Run the development servers

```bash
# From root — runs both concurrently
npm install   # install concurrently
npm run dev

# OR separately:
npm run dev:server   # Backend on :5000
npm run dev:client   # Frontend on :5173
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🌐 API Reference

### Auth Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user/admin |
| POST | `/api/auth/login` | Login and get JWT |
| GET | `/api/auth/me` | Get current user (protected) |

### Queue Endpoints
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/api/queue` | Get all active queues | Public |
| GET | `/api/queue/:id` | Get single queue | User |
| POST | `/api/queue/create` | Create queue | Admin |
| POST | `/api/queue/join-queue` | Join a queue | User |
| GET | `/api/queue/my-status/:queueId` | Get user's position | User |
| POST | `/api/queue/next-user` | Call next person | Admin |
| DELETE | `/api/queue/leave-queue` | Leave a queue | User |
| DELETE | `/api/queue/remove-user` | Remove user from queue | Admin |
| PUT | `/api/queue/:id/toggle` | Toggle active state | Admin |
| DELETE | `/api/queue/:id` | Delete a queue | Admin |

---

## 🗂️ Database Models

### User
```js
{
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  role: 'user' | 'admin',
  timestamps: true
}
```

### Queue
```js
{
  queueName: String,
  description: String,
  isActive: Boolean,
  avgServiceTime: Number,  // minutes
  ticketCounter: Number,
  createdBy: ObjectId (ref: User),
  users: [{
    user: ObjectId (ref: User),
    joinedAt: Date,
    status: 'waiting' | 'called' | 'served',
    ticketNumber: Number
  }],
  timestamps: true
}
```

---

## 🎨 Pages

| Page | Route | Access |
|------|-------|--------|
| Landing | `/` | Public |
| Login | `/login` | Public |
| Register | `/register` | Public |
| User Dashboard | `/dashboard` | User |
| Admin Dashboard | `/admin` | Admin only |
| Live Queue Board | `/live` | Public |

---

## 🚢 Deployment

### Frontend → Vercel

1. Push `client/` folder to GitHub
2. Connect repo to [Vercel](https://vercel.com)
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com/api`

### Backend → Render

1. Push `server/` folder to GitHub
2. Create new **Web Service** on [Render](https://render.com)
3. Set build command: `npm install`
4. Set start command: `node index.js`
5. Add environment variables from `server/.env`

---

## 🔐 Security Notes

- Passwords are hashed with bcrypt (salt rounds: 12)
- JWT tokens expire in 7 days
- Admin-only routes protected by role middleware
- CORS configured to allow only the frontend origin

---

## 📝 License

MIT — Free to use and modify.

---

Made with 💜 using the MERN stack

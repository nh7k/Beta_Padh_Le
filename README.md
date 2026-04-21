# 📚 NexusLMS — Library Management System

<div align="center">

![NexusLMS Banner](https://img.shields.io/badge/NexusLMS-Library%20Management%20System-6366f1?style=for-the-badge&logo=bookstack&logoColor=white)

[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-10.x-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io/)

A powerful, modern, full-stack Library Management System for universities and colleges.
Track books, manage issues, automate fines, and delight your readers.

</div>

---

## ✨ Features

- 🔐 **Role-Based Access** — Separate dashboards for Admin and Students
- 📖 **Book Management** — Add, edit, search, and track books with QR codes
- 📋 **Issue & Return** — Students can issue books online, admins manage returns
- 🔖 **Reservations** — Reserve books with 48-hour hold system
- 💰 **Fine Management** — Automatic fine calculation for overdue books
- 📊 **Dashboard Analytics** — Real-time stats and activity feed
- 🌙 **Dark UI** — Beautiful purple gradient dark theme

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express 5, TypeScript |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT (JSON Web Tokens) |
| Package Manager | pnpm (workspace monorepo) |
| UI Components | shadcn/ui, Framer Motion, Lucide Icons |

---

## 📁 Project Structure

```
NexusLMS/
├── artifacts/
│   ├── api-server/          # Backend (Node.js + Express)
│   │   ├── src/
│   │   │   ├── routes/      # API routes
│   │   │   │   ├── auth.ts
│   │   │   │   ├── books.ts
│   │   │   │   ├── issues.ts
│   │   │   │   ├── reservations.ts
│   │   │   │   ├── fines.ts
│   │   │   │   ├── users.ts
│   │   │   │   └── dashboard.ts
│   │   │   ├── lib/
│   │   │   │   └── auth.ts
│   │   │   └── index.ts
│   │   └── .env             # Backend env variables (YOU CREATE THIS)
│   │
│   └── library-app/         # Frontend (React + Vite)
│       ├── src/
│       │   ├── pages/
│       │   │   ├── admin/
│       │   │   ├── student/
│       │   │   ├── login.tsx
│       │   │   ├── register.tsx
│       │   │   └── landing.tsx
│       │   ├── components/
│       │   └── lib/
│       │       └── auth.tsx
│       └── .env             # Frontend env variables (YOU CREATE THIS)
│
├── lib/
│   ├── db/                  # MongoDB Mongoose Models
│   ├── api-client-react/    # Auto-generated API client
│   └── api-zod/             # Zod validation schemas
│
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ → [Download](https://nodejs.org/)
- **pnpm** package manager:
  ```bash
  npm install -g pnpm
  ```
- **MongoDB Atlas** account (free) → [Sign up](https://cloud.mongodb.com)

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

---

### Step 2 — Fix Windows Compatibility (Windows only)

```cmd
node -e "const fs=require('fs'); const p=JSON.parse(fs.readFileSync('package.json','utf8')); delete p.scripts.preinstall; fs.writeFileSync('package.json',JSON.stringify(p,null,2));"
```

---

### Step 3 — Install Dependencies

```bash
pnpm i --shamefully-hoist
```

---

### Step 4 — Setup MongoDB Atlas

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) and sign in
2. Create a free **Cluster** (M0 free tier)
3. Go to **Security → Database Access** → Add a user with username & password
4. Go to **Security → Network Access** → Add IP → **Allow Access from Anywhere** (`0.0.0.0/0`)
5. Go to **Cluster** → **Connect** → **Drivers** → Copy connection string:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?appName=Cluster0
   ```

---

### Step 5 — Create Environment Files

#### Backend `.env` → `artifacts/api-server/.env`

```env
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/library?retryWrites=true&w=majority&appName=Cluster0
PORT=3001
```

Run this command (replace values with yours):

```cmd
node -e "require('fs').writeFileSync('artifacts\\api-server\\.env', 'MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/library?retryWrites=true&w=majority&appName=Cluster0\nPORT=3001\n')"
```

#### Frontend `.env` → `artifacts/library-app/.env`

```env
PORT=5173
BASE_PATH=/
VITE_API_URL=http://localhost:3001
```

Run this command:

```cmd
node -e "require('fs').writeFileSync('artifacts\\library-app\\.env', 'PORT=5173\nBASE_PATH=/\nVITE_API_URL=http://localhost:3001\n')"
```

#### What Each Variable Does

**Backend:**

| Variable | Example | Description |
|----------|---------|-------------|
| `MONGODB_URI` | `mongodb+srv://user:pass@...` | MongoDB Atlas connection string |
| `PORT` | `3001` | Port the backend API runs on |

**Frontend:**

| Variable | Example | Description |
|----------|---------|-------------|
| `PORT` | `5173` | Port the frontend dev server runs on |
| `BASE_PATH` | `/` | Base URL path for the React app |
| `VITE_API_URL` | `http://localhost:3001` | Backend API URL the frontend calls |

---

## ▶️ Running the Project

Open **two terminals** simultaneously.

### Terminal 1 — Backend

```bash
pnpm --filter api-server dev
```

✅ You should see:
```
MongoDB connected successfully
Server listening on port 3001
```

### Terminal 2 — Frontend

```bash
pnpm --filter library-app dev
```

✅ You should see:
```
VITE ready
Local: http://localhost:5173/
```

### Open in Browser

```
http://localhost:5173
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | admin2@library.edu | admin123 |
| 🎓 Student | student@library.edu | student123 |

---

## 🔧 Common Errors & Fixes

### ❌ `sh is not recognized` (Windows)
```cmd
node -e "const fs=require('fs'); const p=JSON.parse(fs.readFileSync('package.json','utf8')); delete p.scripts.preinstall; fs.writeFileSync('package.json',JSON.stringify(p,null,2));"
```

### ❌ `MONGODB_URI must be set`
Create `artifacts/api-server/.env` with your MongoDB connection string (see Step 5).

### ❌ `PORT environment variable is required`
Create `artifacts/library-app/.env` with `PORT=5173` (see Step 5).

### ❌ `EADDRINUSE: address already in use :::3001`
```cmd
for /f "tokens=5" %a in ('netstat -ano ^| findstr :3001') do taskkill /PID %a /F
```

### ❌ `Cannot find module @rollup/rollup-win32-x64-msvc`
```cmd
taskkill /F /IM node.exe
rd /s /q node_modules
pnpm i --shamefully-hoist
```

### ❌ `Failed to load PostCSS config`
```cmd
node -e "require('fs').writeFileSync('artifacts\\library-app\\postcss.config.js', 'export default { plugins: { tailwindcss: {}, autoprefixer: {} } };\n')"
```

---

## ✅ Quick Start Checklist

- [ ] Node.js v18+ installed
- [ ] pnpm installed
- [ ] Repository cloned
- [ ] Windows fix applied (Step 2)
- [ ] `pnpm i --shamefully-hoist` completed
- [ ] MongoDB Atlas cluster running
- [ ] `artifacts/api-server/.env` created
- [ ] `artifacts/library-app/.env` created
- [ ] Backend running on `http://localhost:3001`
- [ ] Frontend running on `http://localhost:5173`

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

Made with ❤️ by **nh7k**

⭐ Star this repo if you found it helpful!

</div>

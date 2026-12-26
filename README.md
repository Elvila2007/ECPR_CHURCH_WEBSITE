# ECPR Church Management & Information System

Professional church and NGO website for **Eglise Chretienne de Pentecote au Rwanda (ECPR ASBL)**.

## Stack
- MongoDB (`ecpr_church_db`)
- Express.js + Node.js (backend API)
- React + Vite + Tailwind CSS (frontend)
- JWT auth, bcryptjs, Multer + Cloudinary, Recharts, jsPDF

## Project Structure
- `backend/` API, models, controllers, routes, scripts
- `frontend/` React app (public website + admin dashboard)

## Prerequisites (Windows 11)
1. Install **Node.js LTS** (includes npm): https://nodejs.org
2. Install **MongoDB Community Server** and make sure the MongoDB service is running (or use MongoDB Atlas).
3. (Optional for image uploads) Create a free Cloudinary account.

## 1) Backend Setup
Open PowerShell:

```powershell
cd C:\Users\Elvira\Documents\ECPR\ECPR_CHURCH_WEBSITE\backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set:
- `MONGO_URI=mongodb://127.0.0.1:27017/ecpr_church_db`
- `JWT_SECRET=` a long random secret
- `CLIENT_URL=http://localhost:5173`
- Cloudinary keys (for uploads)
- `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` (strong password you choose)

Create the first superadmin (run once):

```powershell
npm run seed:admin
```

Seed default church profile/settings/partners/doctrine placeholders (safe, editable):

```powershell
npm run seed:data
```

Start backend:

```powershell
npm run dev
```

Backend runs at: `http://localhost:5000`

## 2) Frontend Setup
Open a new PowerShell window:

```powershell
cd C:\Users\Elvira\Documents\ECPR\ECPR_CHURCH_WEBSITE\frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend runs at: `http://localhost:5173`

## Admin Login
- Go to: `http://localhost:5173/admin/login`
- Sign in with the `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` you set in `backend/.env`.

## Main Features
- Public website: Home, About, Doctrine, Leadership, Ministries, Projects, Events, News, Gallery, Partners, Contact, Prayer Request, Donate
- Admin dashboard: CRUD management for profile, doctrine, leaders, ministries, projects, events, news, gallery, partners, messages, prayer requests, donations, users, settings
- Reports: CSV/PDF/print for key modules
- Security: hashed passwords, JWT auth, role-based access, validation, rate limiting, Helmet, CORS

## Notes
- No online payment is processed by default; donation page shows admin-managed instructions.
- Prayer requests are private (admin-only).
- Public pages show published/active content only.

## Production Build (frontend)
```powershell
cd frontend
npm run build
npm run preview
```

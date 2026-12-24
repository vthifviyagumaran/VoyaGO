# VoyaGo: Sri Lanka Travel, Tourism and Car Rental Management System

| App | Folder | URL |
|---|---|---|
| Backend API (Express, MongoDB) | backend | http://localhost:5000/api |
| Customer site | customer-frontend | http://localhost:5173 |
| Staff portal | staff-frontend | http://localhost:5174 |
| Admin portal | admin-frontend | http://localhost:5175 |

## Requirements
Node.js 22.12 or later, and MongoDB (local Community Server or MongoDB Atlas).

## Setup
Run `npm install` in each of the four folders, then copy each `.env.example` to `.env`
(`cp .env.example .env`, or `copy .env.example .env` on Windows).

In `backend/.env` set MONGO_URI, JWT_SECRET and the ADMIN_* values, then run `npm run seed:admin`.

## Run (one terminal per app)
    cd backend && npm run dev
    cd customer-frontend && npm run dev
    cd staff-frontend && npm run dev
    cd admin-frontend && npm run dev

## Roles
- Customers register on the customer site.
- Staff accounts are created by an admin: `POST /api/users` with name, email, password and role "staff"
  (the admin screen for this is not built yet).

## Current status
Working: registration, login, sessions, role checks, user list/create API, health check and list endpoints.
Not yet built: create/update/delete logic (returns 501) and the management screens.

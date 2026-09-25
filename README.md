# Study Planner

A full-stack web app for keeping track of courses, assignments and exams in one place.

## Features

- Sign up / log in with JWT authentication
- Add courses and assignments with due dates, type and priority
- Calendar view of upcoming deadlines
- Overview page with progress charts
- Upload a syllabus PDF and pull out dates automatically, then import them as assignments
- Profile page to update details and change password

## Tech stack

- **Frontend:** React (Vite), Tailwind CSS, Zustand, React Router, Recharts, Framer Motion
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Multer, pdf-parse

## Project structure

```
client/   React frontend
server/   Express API (routes, models, auth middleware)
```

## Running locally

You need Node.js and a MongoDB database (local or Atlas).

**Backend**

```bash
cd server
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
node server.js         # runs on http://localhost:5001
```

**Frontend**

```bash
cd client
npm install
npm run dev            # runs on http://localhost:5173
```

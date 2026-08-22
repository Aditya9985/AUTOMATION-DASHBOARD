# 🚀 QA Automation Hub — Cloud-Connected Leaderboard Dashboard

> A gamified, real-time automation testing dashboard for QA teams — track performance, assign challenges, collaborate, and level up your automation skills.

![Tech Stack](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?style=flat-square&logo=supabase)
![Vite](https://img.shields.io/badge/Vite-8-purple?style=flat-square&logo=vite)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-pink?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [Test Credentials](#test-credentials)
- [Project Structure](#project-structure)
- [Scripts](#scripts)

---

## Overview

**QA Automation Hub** is a cloud-connected, real-time dashboard built for automation testing teams. It gamifies the QA learning experience by turning automation challenges into point-based tasks, maintaining a live leaderboard, and enabling team collaboration through a built-in community Q&A board.

Managers can assign tasks, review submissions, award points, and manage seating arrangements. Engineers can accept skill challenges, submit proof-of-work, post questions, and view their personal performance resume — all in one place.

---

## Features

### 👤 Role-Based Dashboards
- **Manager View** — Assign tasks, review submissions, award points, view full performance reports, manage seating.
- **User/Engineer View** — View personal tasks, submit proof of work, track points & rank, access the Training Hub.

### 🏆 Live Leaderboard & Ranking System
A real-time leaderboard sorted by total points, with dynamic rank upgrades:

| Rank | Points Required |
|---|---|
| NOOB | 0+ pts |
| ROOKIE | 1,000+ pts |
| PRO | 5,000+ pts |
| GRANDMASTER | 10,000+ pts |
| LEGENDARY MASTER | 20,000+ pts |

### 🎯 Skill Training Hub
Categorised automation challenges across:
- Selenium WebDriver
- Playwright
- Appium
- Cucumber BDD
- Katalon

Each challenge can only be accepted once per user, ensuring progression tracking.

### 💬 Community Q&A (Team Connect)
Engineers can post questions and discussions that the whole team can see. Automated achievement announcements are posted here when a task is approved.

### 🏢 Interactive Seat Map
An SVG-based office floor planner. Managers can assign engineers to specific seats. Real-time updates reflect occupancy status live.

### 📄 My Resume
A built-in professional resume view for each engineer, including skill sets, professional experience, and a detailed **About This Project** section.

### 📊 Performance Report
Managers can generate a full digital performance report (printable as PDF) listing all engineers, their points, task counts, and links to submitted work.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 19 + Vite 8 |
| Animations | Framer Motion 12 |
| Icons | Lucide React |
| Backend / Database | Supabase (PostgreSQL + Realtime) |
| Styling | Vanilla CSS |
| Excel Export | SheetJS (xlsx) |
| Language | JavaScript (JSX) |

---

## Getting Started

### Prerequisites
- Node.js v18+
- npm v9+
- A [Supabase](https://supabase.com) project with the tables described below

### Installation

```bash
# Clone the repository
git clone https://github.com/Aditya9985/AUTOMATION-DASHBOARD.git
cd AUTOMATION-DASHBOARD

# Install dependencies
npm install
```

### Running Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Building for Production

```bash
npm run build
```

---

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

> ⚠️ **Never commit your `.env` file** — it is already listed in `.gitignore`.

---

## Database Schema

The application uses the following Supabase (PostgreSQL) tables:

### `users`
| Column | Type | Description |
|---|---|---|
| `id` | text (PK) | Employee login ID |
| `name` | text | Full name |
| `pass` | text | Plain-text password |
| `role` | text | `user` or `manager` |
| `avatar` | text | Single character avatar initial |
| `points` | integer | Total accumulated points |
| `tasks` | integer | Task counter field |
| `seat_id` | text | Office seat assignment |
| `created_at` | timestamptz | Record creation timestamp |

### `tasks`
| Column | Type | Description |
|---|---|---|
| `id` | bigint (PK) | Auto-increment task ID |
| `title` | text | Task name |
| `description` | text | Task details |
| `assigned_to` | text | FK → users.id |
| `status` | text | `pending`, `submitted`, or `completed` |
| `proof` | text | URL link submitted as proof |
| `points_awarded` | integer | Points awarded on completion |
| `challenge_id` | text | Links to a Training Hub challenge ID |
| `created_at` | timestamptz | Record creation timestamp |

### `discussions`
| Column | Type | Description |
|---|---|---|
| `id` | bigint (PK) | Auto-increment ID |
| `author` | text | FK → users.id |
| `author_name` | text | Display name of the author |
| `text` | text | Message content |
| `created_at` | timestamptz | Record creation timestamp |

### `replies`
| Column | Type | Description |
|---|---|---|
| `id` | bigint (PK) | Auto-increment ID |
| `discussion_id` | bigint | FK → discussions.id |
| `author` | text | FK → users.id |
| `author_name` | text | Display name of the author |
| `text` | text | Reply content |
| `created_at` | timestamptz | Record creation timestamp |

---

## Test Credentials

| Role | Login ID | Password |
|---|---|---|
| Manager | `admin` | `adminpassword` |
| Engineer | `test` | `test123` |
| Engineer | `tester_jane` | `testpassword` |
| Engineer | `tester_john` | `testpassword` |

---

## Project Structure

```
AUTOMATION-DASHBOARD/
├── public/
│   ├── logo.jpg          # App logo
│   ├── favicon.svg       # Browser tab icon
│   └── icons.svg         # Additional icons
├── src/
│   ├── App.jsx           # Main application component (all views/components)
│   ├── data/
│   │   └── challenges.js # Training Hub challenge definitions
│   ├── lib/
│   │   └── supabase.js   # Supabase client initialisation
│   ├── index.css         # Global styles
│   └── main.jsx          # React entry point
├── index.html            # Root HTML file
├── vite.config.js        # Vite configuration
├── package.json          # Dependencies & scripts
└── .env                  # Environment variables (not committed)
```

---

## Scripts

| Script | Command | Description |
|---|---|---|
| Dev Server | `npm run dev` | Start local development server |
| Build | `npm run build` | Build production bundle |
| Preview | `npm run preview` | Preview production build locally |

---

## 🔐 Security Note

> This project uses plain-text passwords stored in the database for simplicity in a controlled training environment. For any production deployment, replace this with Supabase Auth or a proper hashed password system.

---

## 📝 License

This project is private and intended for internal team use.

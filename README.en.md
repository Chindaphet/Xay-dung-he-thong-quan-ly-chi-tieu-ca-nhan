<div align="center">

**🌐 Language / Ngôn ngữ / ภาษา:**
[🇻🇳 Tiếng Việt](./README.md) · **🇬🇧 English** · [🇹🇭 ภาษาไทย](./README.th.md)

</div>

# PERSONAL EXPENSE MANAGEMENT SYSTEM

**System Name:** Devo – Personal Expense Management System

## 1. Project Overview

In modern life, personal finance management plays a vital role for everyone. However, many people still struggle to track income, control spending, and plan their budgets effectively.

Motivated by this need, the **"Personal Expense Management System"** project delivers a modern, intuitive, and secure web application that helps users manage their personal finances with ease.

Devo enables users to record income and expenses, manage categories and payment methods, set monthly budgets, automate recurring transactions, track **Savings Goals**, earn **Achievements & Streaks**, inspect smart financial analytics, simulate spending scenarios (What-If Simulator), export CSV/PDF reports, **convert 22 currencies with real-time exchange rates**, follow **6 interactive Spotlight Guided Tours**, receive **live Supabase header notifications**, customize 5 color theme palettes, and manage personal profiles with custom avatars.

## 2. Project Objectives

- Build a personal income and expense management system on a modern web stack.
- Help users track, categorize, and control transactions, budgets, recurring entries, and savings goals.
- Visualize financial data through interactive charts, smart analysis, and a What-If scenario simulator.
- Provide full multi-language support (Vietnamese, English, Thai) and real-time multi-currency conversion across **22 world & ASEAN currencies**.
- Ensure strong data security (Supabase Row Level Security, JWT authentication, and Express Rate Limiting).

## 3. Core Features

### 3.1. Account & Personal Profile Management
- Sign up, sign in (email/username or Google OAuth), and sign out.
- Password recovery via email and in-app password change in Settings.
- Edit personal profile details and **upload / update / remove custom avatars** (JPG, PNG, WebP ≤ 2 MB stored in Supabase Storage).

### 3.2. Transaction Management & Reports
- Add, edit, delete, and search/filter income and expense transactions by date range, category, type, and payment method, complete with **quick date filter presets** (Today, 7 Days, This Month, Last Month).
- Record transactions in their **original currency** (supporting **22 currencies** such as `VND`, `USD`, `THB`, `LAK`, `EUR`, `JPY`, `KRW`, `CNY`, `GBP`, `SGD`, ...), displaying both original and converted values alongside a per-currency breakdown summary.
- **Export CSV (UTF-8 BOM)** compatible with Excel for Vietnamese/Thai text and a **Monthly PDF Report Modal** ready for printing.

### 3.3. Categories & Payment Methods
- Create, edit, toggle active status, and delete income/expense categories (with colors, icons, and confirmation modal).
- Manage payment methods (Cash, Bank Transfer, Credit Card, Debit Card, E-Wallet) including create, edit, toggle, and **delete with confirmation**.

### 3.4. Dashboard
- Summarize total income, total expenses, net balance, and savings rate for any selected date range.
- Interactive income vs. expense bar charts (monthly/weekly), category breakdown doughnut chart, per-currency breakdown, and recent transactions table.

### 3.5. Budget & Recurring Transactions
- Configure overall monthly budgets and per-category limits with overspending alerts.
- Create and manage recurring transactions (daily, weekly, monthly, yearly) with automatic due-transaction generation.

### 3.6. Smart Analysis & What-If Simulator
- Analyze monthly spending trends, calculate a financial health score, and provide actionable recommendations.
- Simulate the financial impact of reducing category spending or adjusting monthly budgets/savings targets.

### 3.7. Savings Goals & Achievements
- **Savings Goals:** Create, edit, contribute toward goals, and visually track progress percentages, target dates, and currencies (protected by RLS on `savings_goals`).
- **Achievements & Streaks:** XP points, levels, unlockable badges, and daily tracking streaks to encourage consistent financial habits.

### 3.8. Multi-Language, 5 Themes, 22 Currencies, Guided Tours & Live Notifications
- 100% parity across 3 languages: **Vietnamese (`vi`)**, **English (`en`)**, and **Thai (`th`)**.
- **Light/Dark Mode** paired with **5 color theme palettes** (Royal Violet, Ocean Blue, Emerald Green, Navy & Gold, Swiss Minimal), fluidly responsive across small Mobile screens, Tablets/iPads, Desktops, and UltraWide monitors.
- **Expanded 22-Currency Support:** Quick-toggle primary currencies (**VND**, **USD**, **THB**) plus 19 additional world/ASEAN currencies via a searchable dropdown picker, showing original + converted amounts powered by **real-time exchange rates** from ExchangeRate-API (`open.er-api.com`, jsDelivr fallback) with a 1-hour cache and manual refresh in Settings.
- **Interactive Spotlight Guided Tours:** 6 game-style step-by-step walkthroughs in the Help Center (`HelpCenter`) with blurred backdrop spotlights and auto-opening live forms for Transactions, Budget, Recurring, Smart Analysis, Savings Goals, and Categories.
- **Live Header Notifications:** Real-time Supabase-backed notification bell (monthly budget ≥ 80%/100% alerts, savings goal milestones, admin support replies, active recurring summary) with click-to-navigate, single-item dismiss, and Clear All controls.

## 4. Technology Stack

### 4.1. Frontend (`client/`)
| Technology | Purpose |
|---|---|
| React 19 + Vite 8 | High-performance SPA with route/page code-splitting |
| `@supabase/supabase-js` | Authentication (Email + Google OAuth), PostgreSQL queries (RLS), and Avatar Storage |
| Chart.js (`react-chartjs-2`) & Recharts | Financial data visualization |
| Lucide React | Consistent icon library |
| ExchangeRate-API (`open.er-api.com`) | Real-time exchange rates for 22 world & ASEAN currencies |

### 4.2. Backend REST & Worker (`server/` – standalone optional)
| Technology | Purpose |
|---|---|
| Node.js + Express 5 | Layered MVC RESTful API (`routes → controllers → services → repositories → validators`) |
| PostgreSQL (`pg`) | Relational database storage |
| JWT (`jsonwebtoken`) + `bcrypt` | Access/Refresh token authentication & password hashing |
| `helmet`, `cors`, `express-rate-limit` | Security headers, CORS protection, and brute-force rate limiting |
| `node-cron` + `nodemailer` | Recurring jobs, Gamification Worker, and email delivery |

## 5. Project Structure (MVC Architecture)

The project follows a clean **MVC / Layered Architecture**:
- **Model & Data Layer:** `supabase_schema.sql`, `client/src/services/`, `server/src/repositories/`, `server/src/services/`
- **View Layer:** `client/src/pages/`, `client/src/components/`, `client/src/styles/`, `client/src/locales/`
- **Controller & Routing Layer:** `client/src/App.jsx`, `client/src/contexts/`, `server/src/routes/`, `server/src/controllers/`, `server/src/validators/`

```text
Xay-dung-he-thong-quan-ly-chi-tieu-ca-nhan/
├── .github/workflows/           # Automated CI (ci.yml: client lint/build & server unit tests; graceful shutdown)
├── client/                      # React + Vite web app (View & Client Logic)
│   ├── public/
│   ├── src/
│   │   ├── components/          # common/ (GuidedTour, CurrencyBreakdown), dashboard/, layout/, transactions/ (MonthlyReportModal)
│   │   ├── contexts/            # LanguageContext, ThemeContext, CurrencyContext
│   │   ├── data/                # tourConfigs.js (6 interactive guided tour definitions)
│   │   ├── hooks/               # useLanguage, useCurrency
│   │   ├── locales/             # en/, vi/, th/, languages.js
│   │   ├── pages/               # Dashboard, Transactions, Categories, PaymentMethods, Budget,
│   │   │                        # Recurring, SavingsGoals, Achievements, SmartAnalysis, WhatIfSimulator,
│   │   │                        # HelpCenter, MyProfile, Settings
│   │   ├── services/            # supabase.js, auth.js, api.js, exchangeRates.js
│   │   ├── styles/              # Modular page/component stylesheets
│   │   └── utils/               # exportCsv.js
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                      # Express + PostgreSQL Backend (MVC REST API & Worker)
│   ├── database/migrations/     # 001_initial_schema.sql
│   ├── src/                     # config/, controllers/, jobs/, middlewares/, repositories/,
│   │                            # routes/, services/, utils/, validators/, workers/
│   ├── tests/                   # Unit & integration tests (node --test)
│   └── package.json
├── supabase_schema.sql          # Unified idempotent Supabase SQL schema (incl. savings_goals, RLS, RPC, avatar storage, multi-currency)
├── .env.example
└── README.md / README.en.md / README.th.md
```

## 6. Team Allocation & GitHub Workflow

The team follows **GitHub Flow**: each member works on a dedicated **branch**, writes **Conventional Commits** (`feat:`, `fix:`, `test:`, `ci:`), opens a **Pull Request**, passes **GitHub Actions CI**, and merges into `main`.

| Member | GitHub Account / Branch | Assigned Modules & Directories |
|---|---|---|
| **Lattanaphimphone Chindaphet** | `Chindaphet` (`main`) | Core MVC architecture, Express Backend & Gamification Worker (`server/src/`), Smart Analysis, core Frontend (`client/src/`) |
| **Phitsamay** | `Cosmx-0` (`Phitsamay`, PR #2–#7) | Supabase Auth/API/Storage (`client/src/services/`, `supabase_schema.sql`), Profile & Avatar upload, Real-time Multi-Currency (`CurrencyContext`, `exchangeRates.js`), 5 Theme Palettes (`ThemeContext`), 3-language i18n (`vi`/`en`/`th`), Help Center, UI/UX polish & security hardening |
| **Saengnga** | `luangchomsanga` (`SaNga`, PR #10, #15) | `savings_goals` schema & RLS (`supabase_schema.sql`), CRUD APIs (`client/src/services/api.js`), **Savings Goals** page (`SavingsGoals.jsx`, `savings-goals.css`), Payment Method delete with confirmation (`PaymentMethods.jsx`); **22-currency searchable picker** & original+converted display (`exchangeRates.js`, `CurrencyContext.jsx`, `Settings.jsx`), **6 interactive Spotlight Guided Tours** (`GuidedTour.jsx`, `tourConfigs.js`, `HelpCenter.jsx`), **live Supabase header notifications** (`Header.jsx`), cascade-delete fixes, and fluid multi-device responsive UI (`index.css`, `transactions.css`) |
| **Aisavanh** | `Aisavanh` (`Aisavanh`, PR #11) | **Achievements & Streaks** page (`Achievements.jsx`, `achievements.css`), expanded Unit Tests (`server/tests/extra-validators.test.js`), and **GitHub Actions CI** workflow (`.github/workflows/ci.yml`) |
| **Syvone** | `syvone` (`Syvone`, PR #9) | Multi-currency **UTF-8 CSV Export** (`client/src/utils/exportCsv.js`), **Monthly PDF Report Modal** (`components/transactions/MonthlyReportModal.jsx`), and quick date filters (`Transactions.jsx`) |

## 7. Prerequisites

- **Node.js** 20+ and **npm**
- A **[Supabase](https://supabase.com)** project (Auth + PostgreSQL + Storage)
- Local **PostgreSQL** (only needed if running the optional Express backend in `server/`)

## 8. Installation & Setup

### Step 1. Initialize the Supabase Database
Open **Supabase Dashboard → SQL Editor** and run the single file **`supabase_schema.sql`** (includes all tables, `savings_goals`, RLS policies, auth sync triggers, username login RPC, recurring transaction RPC, `avatars` storage bucket, and multi-currency columns; safe to re-run).

### Step 2. Configure & Run the Frontend (`client/`)
```powershell
cd client
Copy-Item .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in client/.env
npm install
npm run dev
```
Open the app at: `http://localhost:9165`

### Step 3. Lint & Production Build
```powershell
cd client
npm run lint
npm run build
```

### Step 4. Run Express Backend & Tests (Optional)
```powershell
Copy-Item .env.example .env
# Update PostgreSQL, JWT_SECRET, and SMTP values in .env
cd server
npm install
npm test
npm run dev
```
The backend runs on `http://localhost:6116` (health check at `/api/health`).

## 9. Security

- **Supabase Row Level Security (RLS):** Each user can only read/write their own financial records and avatar folder (`<user_id>/`).
- **No Secrets in Source Control:** All `.env` files are excluded via `.gitignore`.
- **Express Backend:** `bcrypt` password hashing (cost 12), short-lived Access Tokens + hashed Refresh Tokens, `helmet`, `cors`, `100kb` JSON body limit, and `express-rate-limit` brute-force protection.

## 10. Supported Languages

| Code | Language |
|---|---|
| `vi` | Tiếng Việt (Vietnamese) |
| `en` | English |
| `th` | ภาษาไทย (Thai) |

## 11. Project Status

Developed as an academic team project with full core features, automated testing (unit tests & GitHub Actions CI), and production-ready deployment.

Build a privacy-first personal finance and net worth tracking web application 
called "FinBoom" tailored for Indian investors. The app should be built with 
React (Next.js), Tailwind CSS, and Supabase as the backend/database.

---

## 🔐 Authentication
- Google OAuth + Email/Password login via Supabase Auth
- Secure session management
- Row-Level Security (RLS) on all database tables

---

## 👤 User Profile
- Onboarding form: name, age, monthly income, dependents, city
- Used for personalized financial health recommendations
- Support multiple profiles: self, spouse, parents, kids, business

---

## 📊 Dashboard (Home)
- Net Worth summary card (Total Assets - Liabilities)
- Net Worth Over Time line chart (monthly trend)
- Asset allocation donut/pie chart (Equity, MF, Real Estate, Gold, EPF, etc.)
- Income vs Expenses bar chart (monthly)
- Savings Rate %
- Goals progress summary
- Essentials health check widget (Insurance, Emergency Fund)
- Quick stats: Total Assets, Total Liabilities, Number of assets

---

## 💼 Assets Module (20+ Indian Asset Classes)
Support the following asset categories:
- Equity (Stocks – NSE/BSE)
- Mutual Funds (SIP + Lumpsum)
- Real Estate (Flat, Plot, Commercial)
- Gold & Silver (Physical + SGBs)
- EPF (Employee Provident Fund)
- PPF (Public Provident Fund)
- NPS (National Pension System)
- SSY (Sukanya Samriddhi Yojana)
- Fixed Deposits (FD)
- Recurring Deposits (RD)
- Crypto
- US Stocks
- Bonds
- ULIPs
- NSC / KVP
- Savings Account / Cash
- Vehicles
- Other Assets

Each asset entry should have:
- Name, category, quantity, purchase price, current value
- Currency (INR, USD, SGD, etc.)
- Purchase date
- Notes/tags

Features:
- Manual entry form for each asset type
- CSV/Excel import (Zerodha Console & Groww format support)
- Live price refresh for stocks, MFs, gold, silver
- Auto-categorization on import

---

## 💳 Liabilities Module
- Home Loan, Car Loan, Personal Loan, Credit Card, Education Loan, Other
- Fields: lender name, principal, outstanding amount, EMI, interest rate, start/end date
- Show total liabilities, monthly EMI burden

---

## 💰 Income & Expense Tracking
- Log income entries: salary, freelance, rental, dividends, etc.
- Log expense entries: rent, groceries, EMI, utilities, entertainment, travel, etc.
- Category-wise breakdown (pie chart)
- Monthly trend chart (income vs expenses)
- Savings rate calculation
- Filter by month/year

---

## 🎯 Goals Module
- Create financial goals: Retirement, Emergency Fund, Child Education, Home, Travel, etc.
- Fields: goal name, target amount, target date, linked assets
- Inflation-adjusted target calculator
- Progress bar and % completion
- "On track" vs "Behind" status

---

## 🛡️ Financial Essentials Check
Based on user profile, check:
- Term Life Insurance: Is cover >= 10x annual income?
- Health Insurance: Is cover >= ₹5L per family member?
- Emergency Fund: Is liquid savings >= 6x monthly expenses?
Show status as: ✅ Good / ⚠️ Review Needed / ❌ Missing

---

## 📸 Net Worth Snapshots
- Save a snapshot of net worth at any point in time
- Store all asset/liability line items at that moment
- Compare snapshots side-by-side
- Show growth % between snapshots
- Free: 2/month, Pro: Unlimited

---

## 🌍 Multi-Currency Support
- Support 170+ currencies
- Live FX rates (fetched every 6 hours via open exchange rates API or similar)
- All values converted to INR for net worth display
- Show original currency value alongside INR equivalent

---

## 📤 Import / Export
- Import stocks from Zerodha Console CSV
- Import MFs from Groww CSV
- Generic CSV template for other assets
- Export all data as CSV or JSON (assets, liabilities, goals, snapshots)

---

## 👨‍👩‍👧 Multi-Profile & Sharing (Pro)
- Create profiles: Self, Spouse, Parent, Child, Business
- Consolidated net worth view across all profiles
- Invite CA or family member with view/edit permissions
- Role-based access: Viewer / Editor

---

## 💎 Pricing & Subscription
Implement a Free vs Pro tier:

Free:
- Up to 25 assets
- 5 liabilities, 3 goals
- 2 snapshots/month
- Basic income/expense tracking
- 21-day Pro trial on signup

Pro (Lifetime – ₹899 one-time):
- Unlimited assets, liabilities, goals, snapshots
- Broker CSV import
- Live price refresh
- Multi-currency
- Family profiles
- Priority support

Integrate Razorpay or Stripe for payment.

---

## 🎨 UI/UX Guidelines
- Clean, minimal dashboard design
- Dark mode support
- Mobile responsive (PWA-ready, add to home screen)
- Charts: Use Recharts or Chart.js
- Color coding: Green for assets/income, Red for liabilities/expenses
- Skeleton loaders for data fetching states
- Toast notifications for actions

---

## 🔒 Privacy & Security
- No broker/bank account connections
- All data manually entered or CSV imported
- TLS encryption in transit
- Supabase RLS policies per user
- One-click account + data deletion
- Full data export before deletion

---

## 🗄️ Database Schema (Supabase / PostgreSQL)
Tables:
- users (id, email, name, profile_data)
- profiles (id, user_id, name, type: self/spouse/parent/business)
- assets (id, profile_id, category, name, quantity, purchase_price, 
          current_value, currency, purchase_date, notes)
- liabilities (id, profile_id, type, lender, principal, outstanding, 
               emi, interest_rate, start_date, end_date)
- income_entries (id, profile_id, category, amount, currency, date, notes)
- expense_entries (id, profile_id, category, amount, currency, date, notes)
- goals (id, profile_id, name, target_amount, target_date, linked_assets)
- snapshots (id, profile_id, date, net_worth, assets_json, liabilities_json)
- subscriptions (id, user_id, plan, payment_id, valid_until)

---

## 🧰 Tech Stack
- Frontend: Next.js 14 (App Router) + Tailwind CSS + shadcn/ui
- Backend/DB: Supabase (Auth + PostgreSQL + Storage)
- Charts: Recharts
- Forms: React Hook Form + Zod validation
- State: Zustand or React Context
- Payments: Razorpay (for Indian users)
- FX Rates: Open Exchange Rates API or exchangerate-api.com
- Live Prices: Yahoo Finance API / MF API (mfapi.in) / NSE unofficial API
- Deployment: Vercel.................

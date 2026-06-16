# 💸 SpendSense

A full-stack MERN expense tracker — personal expenses + group bill splitting.

## Tech Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18, Vite, React Router v6, Recharts |
| Backend  | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth     | JWT (7-day token, stored in localStorage) |

---

## Features

### Personal Expenses
- Add / delete expenses with category, amount, date, note
- Filter by category
- Dashboard with monthly and all-time stats

### Group Expenses
- Create groups, add members by email
- Add shared expenses (split equally among all members by default)
- Settlement calculation — greedy algorithm to minimize transactions

### Analytics
- Pie chart: spend by category
- Bar chart: monthly spend for current year
- Category breakdown table

### Auth
- Register / Login with JWT
- Token auto-attached to all API requests via Axios interceptor
- Auto-logout on 401

---

## Getting Started

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (or use MongoDB Atlas free tier)

### 2. Clone & install

```bash
git clone <repo-url>
cd spendsense
npm run install-all
```

### 3. Set up environment

```bash
cd server
cp .env.example .env
# Edit .env — set your MONGO_URI and JWT_SECRET
```

### 4. Run dev servers

```bash
# From root
npm run dev
```

This starts both:
- Backend → http://localhost:5000
- Frontend → http://localhost:5173 (proxied to backend automatically)

---

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login, get JWT |
| GET | /api/auth/me | Get current user |

### Expenses
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/expenses | Get all expenses (filterable) |
| POST | /api/expenses | Add expense |
| DELETE | /api/expenses/:id | Delete expense |
| GET | /api/expenses/analytics | Chart data |

### Groups
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/groups | Get user's groups |
| POST | /api/groups | Create group |
| POST | /api/groups/:id/members | Add member by email |
| POST | /api/groups/:id/expenses | Add shared expense |
| GET | /api/groups/:id/settlements | Get settlement plan |

---

## Settlement Algorithm

The settlement calculation minimizes the number of transactions needed:

1. Calculate **net balance** per member (total paid − total owed)
2. Split into **creditors** (net positive) and **debtors** (net negative)
3. **Greedy match**: pair the largest debtor with the largest creditor, settle as much as possible, repeat

Example: A, B, C each owe differently — algorithm produces the minimum transactions to settle all debts.

---

## Project Structure

```
spendsense/
├── server/
│   ├── index.js          # Express app + MongoDB connection
│   ├── middleware/
│   │   └── auth.js       # JWT verification middleware
│   ├── models/
│   │   ├── User.js       # User schema with bcrypt
│   │   ├── Expense.js    # Personal expense schema
│   │   └── Group.js      # Group schema + settlement method
│   └── routes/
│       ├── auth.js
│       ├── expenses.js
│       └── groups.js
└── client/
    └── src/
        ├── App.jsx        # Routing
        ├── context/
        │   └── AuthContext.jsx   # Global auth state
        ├── utils/
        │   └── api.js     # Axios with auto-auth
        └── pages/
            ├── Dashboard.jsx
            ├── Expenses.jsx
            ├── Groups.jsx
            ├── GroupDetail.jsx
            └── Analytics.jsx
```

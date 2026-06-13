# 💸 Personal Expense Tracker

A full-stack personal finance application to track, categorize, and visualize your daily expenses — built with **React** on the frontend and **Node.js / Express** on the backend.

---

## ✨ Features

- ➕ **Add / Edit / Delete** expenses with title, amount, category & date
- 📊 **Category Pie Chart** — visualize spending by category using Recharts
- 🔍 **Filter & Search** — filter expenses by category, date range, or keyword
- 📋 **Summary Panel** — total spent, average, and category breakdown
- 💰 **Budget Widget** — set budgets per category and track overspending
- 📱 **Responsive Design** — works on desktop and mobile

---

## 🛠️ Tech Stack

| Layer     | Technology                          |
|-----------|--------------------------------------|
| Frontend  | React 18, Vite, Recharts, Axios      |
| Backend   | Node.js, Express 4, UUID             |
| Storage   | File-based JSON (server/data/)       |
| Styling   | Vanilla CSS with CSS Variables       |

---

## 📁 Project Structure

```
expense-tracker/
├── client/                  # React frontend (Vite)
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/             # Axios API calls
│       ├── hooks/           # Custom React hooks
│       └── components/
│           ├── ExpenseForm.jsx
│           ├── ExpenseTable.jsx
│           ├── CategoryChart.jsx
│           ├── FilterBar.jsx
│           ├── SummaryPanel.jsx
│           └── BudgetWidget.jsx
│
└── server/                  # Express backend
    ├── index.js             # Server entry point
    ├── data/                # JSON data storage
    └── routes/
        ├── expenses.js      # CRUD endpoints
        └── budgets.js       # Budget endpoints
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/expense-tracker.git
cd expense-tracker
```

### 2. Start the Backend

```bash
cd server
npm install
npm run dev
```

> Server runs on **http://localhost:5000**

### 3. Start the Frontend

```bash
cd client
npm install
npm run dev
```

> Client runs on **http://localhost:5173**

---

## 🌐 API Endpoints

| Method | Endpoint              | Description            |
|--------|-----------------------|------------------------|
| GET    | `/api/expenses`       | Get all expenses       |
| POST   | `/api/expenses`       | Add a new expense      |
| PUT    | `/api/expenses/:id`   | Update an expense      |
| DELETE | `/api/expenses/:id`   | Delete an expense      |
| GET    | `/api/budgets`        | Get all budgets        |
| POST   | `/api/budgets`        | Set a category budget  |

---

## AI Usage

This project was developed with assistance from ChatGPT and Google Antigravity for:
- Debugging and troubleshooting
- Deployment setup and configuration
- Documentation improvements
- General development guidance

All final code was reviewed, tested, and understood by me before submission.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

Made with ❤️ using React & Node.js

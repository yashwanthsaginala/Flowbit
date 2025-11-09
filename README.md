# 🌾 Flowbit AI Analytics Dashboard & Chat with Data

### 🚀 Full-Stack Assignment — Flowbit Internship

A **production-grade full-stack web application** consisting of:
- 📊 **Interactive Analytics Dashboard**
- 💬 **“Chat with Data” AI Interface** powered by **Vanna AI + Groq LLM**

---

## 🧠 Project Overview

This project enables users to visualize invoice and vendor analytics via dashboards,  
and to interact with the same dataset using **natural-language queries** —  
converted to SQL by a self-hosted **Vanna AI (FastAPI)** service powered by **Groq**.

---

## ⚙️ Tech Stack

### 🖥️ Frontend
- **Framework:** Next.js (App Router, TypeScript)
- **UI:** TailwindCSS + shadcn/ui
- **Charts:** Recharts
- **Deployed on:** Vercel

### ⚙️ Backend
- **Runtime:** Node.js (TypeScript)
- **Framework:** Express.js
- **ORM:** Prisma
- **Database:** PostgreSQL
- **APIs:** REST endpoints for dashboard + chat proxy

### 🤖 AI Layer
- **Framework:** FastAPI (Python)
- **Model Provider:** Groq (LLM-to-SQL)
- **Libraries:** psycopg2, openai SDK, python-dotenv
- **Deployed on:** Render / Railway / Localhost (port 8000)

---

## 🗂️ Monorepo Structure

📁 flowbit-assignment/
│
├── 📂 apps/
│   ├── 📂 api/        # Node.js + Express backend
│   ├── 📂 web/        # Next.js + Tailwind frontend
│   └── 📂 vanna/      # FastAPI + Groq AI microservice
│
├── 📂 prisma/         # Prisma schema and migrations
│
├── 📂 data/
│   └── 📄 Analytics_Test_Data.json
│
└── 📄 README.md


---

## 🧩 Environment Variables

### 🧱 `apps/api/.env`
```bash
DATABASE_URL=postgresql://postgres:Hari%40197s@localhost:5432/flowbitdb
VANNA_API_BASE_URL=http://localhost:8000
PORT=4000

## 🌐 apps/web/.env.local

NEXT_PUBLIC_API_BASE=http://localhost:4000/api

## 🧠 apps/vanna/.env

DATABASE_URL=postgresql://postgres:Hari%40197s@localhost:5432/flowbitdb
GROQ_API_KEY=gsk_your_actual_groq_key_here
PORT=8000

## ▶️ How to Run Locally
1️⃣ Start PostgreSQL
Make sure PostgreSQL is running locally (flowbitdb database exists).

2️⃣ Backend (API)
cd apps/api
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run dev
Runs on : http://localhost:4000

3️⃣ Vanna AI (FastAPI)
cd apps/vanna
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn psycopg2 openai python-dotenv
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
Runs on : http://localhost:8000

4️⃣ Frontend (Next.js)
cd apps/web
npm install
npm run dev
Runs on : http://localhost:3000

🧠 Features

📊 Dashboard 
Overview cards for:
    Total Spend (YTD)
    Total Invoices Processed
    Documents Uploaded
    Average Invoice Value
Charts:
    Invoice Volume & Value Trend
    Top 10 Vendors by Spend
    Cash Outflow Forecast

Searchable invoices table

💬 Chat with Data
Natural language queries (e.g. “Show overdue invoices as of today”)
Backend proxies prompt to Vanna AI
Groq LLM generates SQL → executed on PostgreSQL
Returns SQL + result data table (and chart if applicable)

🔗 API Endpoints

| Endpoint              | Method | Description                   |
| --------------------- | ------ | ----------------------------- |
| `/api/stats`          | GET    | Overview metrics              |
| `/api/invoice-trends` | GET    | Monthly invoice trend         |
| `/api/vendors/top10`  | GET    | Top 10 vendors by spend       |
| `/api/category-spend` | GET    | Spend by category             |
| `/api/cash-outflow`   | GET    | Forecasted outflows           |
| `/api/invoices`       | GET    | Invoice list with filters     |
| `/api/chat-with-data` | POST   | Natural language → SQL → data |

🤖 Vanna AI API

| Endpoint | Method | Description                                                      |
| -------- | ------ | ---------------------------------------------------------------- |
| `/query` | POST   | Accepts `{ "prompt": "user question" }`, returns `{ sql, data }` |

Example:
curl -X POST http://localhost:8000/query \
     -H "Content-Type: application/json" \
     -d '{"prompt": "List top 5 vendors by spend"}'

Response:
{
  "sql": "SELECT v.name, SUM(i.totalAmount) AS spend FROM Invoice i JOIN Vendor v ON i.vendorId=v.id GROUP BY v.name ORDER BY spend DESC LIMIT 5;",
  "data": [
    { "vendor": "Vendor A", "spend": 20345.23 },
    { "vendor": "Vendor B", "spend": 18320.11 }
  ]
}

🧩 Deployment
Frontend + Backend
    Vercel: connect GitHub repo → apps/web
Set environment variables in Vercel dashboard:
    NEXT_PUBLIC_API_BASE=https://your-backend-url/api

Vanna AI 
Render / Railway: 
    deploy apps/vanna 
Environment variables: 
    DATABASE_URL GROQ_API_KEY PORT=8000

🧠 Chat Workflow Diagram

Frontend (Chat UI)
   ↓ POST /api/chat-with-data
Backend (Node.js)
   ↓ Forward to Vanna API /query
Vanna AI (FastAPI)
   ↓ Uses Groq LLM → Generate SQL → Run on PostgreSQL
   ↓ Returns SQL + Data
Frontend displays SQL + table/chart


Author: Yashwanth Saginala
Date: 09  November 2025 
Project: Flowbit AI Internship Assignment

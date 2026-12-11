# Sales Data Visualization

Upload a sales Excel file and get an instant, owner-only analytics dashboard: revenue trends, product/region breakdowns, fast-mover and investment signals, and a timestamped history of every time the data was viewed.

MEAN stack: **M**ongoDB (Atlas) · **E**xpress · **A**ngular 18 · **N**ode.js, with Chart.js for visualization and JWT for authentication.

## Demo

![Demo: login, upload, dashboard, product insights, view history, logout](docs/demo.gif)

*Owner login → dashboard with 6 KPI cards and 4 charts → Product Performance & Investment Insights → Recent Sales table → View History log → logout.*

## Features

- **Excel upload** — drop in a `.xlsx` file, flexible column-name matching (Date, Product, Category, Region, Customer, Quantity, Unit Price, Total)
- **Dashboard** — total revenue, orders, avg order value, units sold, top product, top region, plus revenue-by-month/product/category/region charts
- **Product Performance & Investment Insights** — ranks products by sales velocity (units/month) and growth trend, flags 🔥 Fast Movers and ⭐ the strongest investment candidate
- **Upload history switcher** — compare any past upload or view all data combined
- **Recent Sales table** — paginated raw rows for the selected dataset
- **Owner-only login** — JWT-protected; nobody sees sales data without the admin password
- **Automatic activity log** — every time the owner views the data, it's saved with a timestamp and the market signal (which product looked best) at that moment

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        A[Angular 18 SPA<br/>standalone components]
    end

    subgraph Backend["Node.js + Express API :5000"]
        B[Auth routes<br/>JWT login]
        C[Upload route<br/>multer + xlsx parser]
        D[Sales routes<br/>list / summary / insights]
        E[Auth middleware<br/>verifies JWT on every<br/>sales & upload request]
    end

    F[(MongoDB Atlas<br/>Sale / UploadBatch /<br/>Admin / ActivityLog)]

    A -- "POST /api/auth/login" --> B
    A -- "POST /api/upload (.xlsx)" --> E --> C
    A -- "GET /api/sales/*" --> E --> D
    B -- bcrypt compare --> F
    C -- bulk insert rows --> F
    D -- aggregation pipelines --> F
    D -- "auto-log each view" --> F
```

- **Frontend**: Angular 18 standalone components, `ng2-charts` v6 (`BaseChartDirective` + `provideCharts`), an `HttpInterceptorFn` that attaches the JWT to every request.
- **Backend**: Express routers per concern (`auth`, `upload`, `sales`), a single `requireAuth` middleware gate in front of `/api/sales` and `/api/upload`, MongoDB aggregation pipelines for all chart/insight data (no client-side number crunching).
- **Database**: MongoDB Atlas (free M0 tier). Collections: `sales`, `uploadbatches`, `admins`, `activitylogs`.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Angular 18 (standalone components), Chart.js + ng2-charts v6 |
| Backend | Node.js 20, Express 4, Mongoose 8 |
| Database | MongoDB Atlas (M0 free tier) |
| Auth | JWT (jsonwebtoken) + bcryptjs password hashing |
| File parsing | multer (upload) + xlsx / SheetJS (Excel parsing) |

## Benchmarks

Measured locally (sample dataset: 60 rows, 6 products, 5 regions):

| Metric | Result |
|---|---|
| Frontend initial bundle (raw / transfer) | 578.80 kB / 160.67 kB |
| Frontend production build time | ~7.7 s |
| `POST /api/auth/login` | ~0.25 s |
| `GET /api/sales/summary` (4 aggregations) | ~0.13 s |
| `GET /api/sales/product-insights` (velocity + growth scoring) | ~0.27 s |
| `GET /api/sales?limit=10` (paginated list) | ~0.13 s |

Numbers will vary with dataset size and network latency to your MongoDB Atlas region.

## Project structure

```
sales-data-visualization/
  backend/     Express API: auth, Excel upload, MongoDB storage, aggregation + insights endpoints
  frontend/    Angular app: login, file upload, dashboard, insights, history UI
  docs/        README assets (demo.gif)
```

## Getting started

### 1. Prerequisites

- Node.js 20+
- A MongoDB connection string — either MongoDB Atlas (free M0 tier at [mongodb.com/atlas](https://www.mongodb.com/atlas)) or a local MongoDB instance

### 2. Backend setup

```powershell
cd backend
npm install
copy .env.example .env
```

Edit `backend/.env`:

```
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/sales_data_viz
JWT_SECRET=<a long random string>
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<choose a strong password>
```

`ADMIN_USERNAME` / `ADMIN_PASSWORD` are only used once, to seed the first owner account on startup — change the password after first login if you like, the seed only runs when no matching username exists yet.

```powershell
npm run dev
```

API runs on `http://localhost:5000`.

### 3. Frontend setup

```powershell
cd frontend
npm install
npm start
```

App runs on `http://localhost:4200`.

### 4. Log in

Open `http://localhost:4200`, sign in with the `ADMIN_USERNAME` / `ADMIN_PASSWORD` you set in `backend/.env`, then upload an `.xlsx` file to see the dashboard populate. No data yet? Use the included [`sample-sales-data.xlsx`](sample-sales-data.xlsx) (60 rows) to try it out immediately.

## API reference

All routes except `/api/health` and `/api/auth/login` require `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/login` | Log in with username/password, returns a JWT |
| POST | `/api/upload` | Upload an Excel file (form field `file`) |
| GET | `/api/sales` | Paginated sales rows (`?batchId=&page=&limit=`) |
| GET | `/api/sales/batches` | List all uploaded files |
| GET | `/api/sales/summary` | Chart-ready totals: by month, product, category, region |
| GET | `/api/sales/product-insights` | Velocity/growth ranking per product, fast-mover and investment flags. Auto-logs a view to the activity log |
| GET | `/api/sales/activity-log` | Timestamped history of past views and their market signals |

Expected Excel columns (case-insensitive, flexible naming): Date, Product, Category, Region, Customer, Quantity, Unit Price, Total/Amount.

## Security notes

- `backend/.env` holds real database and JWT secrets — it's git-ignored and must never be committed.
- Change `ADMIN_PASSWORD` from the default before deploying anywhere beyond your own machine.
- The JWT expires after 12 hours; log in again after that.

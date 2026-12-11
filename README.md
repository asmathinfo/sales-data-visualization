# Sales Data Visualization

Upload a sales Excel file and view it as interactive charts. MEAN stack: MongoDB, Express, Angular, Node.js.

## Structure

```
sales-data-visualization/
  backend/   Express API: Excel upload, parsing, MongoDB storage, aggregation endpoints
  frontend/  Angular app: file upload UI, dashboard with charts
```

## Backend setup

```
cd backend
npm install
copy .env.example .env
npm run dev
```

API runs on `http://localhost:5000`.

- `POST /api/upload` — upload an Excel file (form field `file`)
- `GET /api/sales` — list stored sales rows
- `GET /api/sales/batches` — list uploaded files
- `GET /api/sales/summary` — chart-ready aggregated totals (by month, product, category, region)

Expected Excel columns (case-insensitive, flexible naming): Date, Product, Category, Region, Customer, Quantity, Unit Price, Total/Amount.

## Frontend setup

```
cd frontend
npm install
npm start
```

App runs on `http://localhost:4200` and talks to the backend API.

## Requirements

- Node.js 20+
- MongoDB running locally (or a connection string in `backend/.env`)

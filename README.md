# FuelEU Maritime Compliance Platform

A full-stack web application for managing FuelEU Maritime compliance, implementing routes management, compliance balance calculation, banking, and pooling mechanisms.

## 🏗️ Architecture

This project implements **Hexagonal Architecture** (Ports & Adapters / Clean Architecture) for both frontend and backend:

- **Core Domain**: Pure business logic, framework-agnostic
- **Application Layer**: Use cases orchestrating domain logic
- **Ports**: Interfaces defining contracts
- **Adapters**: Implementations for HTTP, database, UI, etc.

### Backend Structure

```
backend/
├── src/
│   ├── core/
│   │   ├── domain/          # Entities & business logic
│   │   ├── application/     # Use cases
│   │   └── ports/           # Repository interfaces
│   ├── adapters/
│   │   ├── inbound/http/    # REST controllers
│   │   └── outbound/postgres/  # Database repositories
│   ├── infrastructure/
│   │   ├── db/              # Migrations & seeds
│   │   └── server/          # Express app setup
│   └── shared/              # Utilities
└── tests/                   # Unit & integration tests
```

### Frontend Structure

```
frontend/
├── src/
│   ├── core/
│   │   ├── domain/          # Types & models
│   │   ├── application/     # Business logic (if any)
│   │   └── ports/           # Service interfaces
│   ├── adapters/
│   │   ├── ui/              # React components
│   │   └── infrastructure/  # API clients
│   └── shared/              # Utilities
└── index.html
```

## 🚀 Features

### 1. Routes Tab
- Display all maritime routes with filters (vessel type, fuel type, year)
- Set baseline route for comparison
- View route details (GHG intensity, fuel consumption, distance, emissions)

### 2. Compare Tab
- Compare routes against baseline
- Calculate percentage difference from baseline
- Identify compliant vs non-compliant routes (based on target intensity)
- Visualize comparison data with charts

### 3. Banking Tab (Article 20)
- View compliance balance (CB) for ships
- Bank positive CB for future use
- Apply banked surplus to deficits
- Track banking records and remaining amounts

### 4. Pooling Tab (Article 21)
- Create pools with multiple ships
- Automatic CB reallocation using greedy algorithm
- Validation of pool rules:
  - Total CB ≥ 0
  - Deficit ships cannot exit worse
  - Surplus ships cannot exit negative
- View pool allocation results

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Language**: TypeScript (strict mode)
- **Framework**: Express
- **Database**: PostgreSQL
- **Testing**: Jest
- **Code Quality**: ESLint, Prettier

### Frontend
- **Library**: React 18
- **Language**: TypeScript (strict mode)
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Testing**: Vitest

## 📋 Prerequisites

- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm or yarn

## 🔧 Setup & Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd FullStack
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL=postgresql://username:password@localhost:5432/fueleu_db

# Run migrations (creates tables)
npm run db:migrate

# Seed database (inserts sample data)
npm run db:seed

# Start development server
npm run dev
```

Backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:3000`

## 🧪 Running Tests

### Backend Tests

```bash
cd backend
npm test              # Run all tests
npm run test:watch    # Watch mode
```

### Frontend Tests

```bash
cd frontend
npm test              # Run all tests
npm run test:ui       # Visual test UI
```

## 📡 API Endpoints

### Routes

- `GET /api/routes` - Get all routes (with optional filters)
- `POST /api/routes/:routeId/baseline` - Set route as baseline
- `GET /api/routes/comparison` - Get baseline comparison data

### Compliance

- `GET /api/compliance/cb?shipId={id}&year={year}` - Get compliance balance
- `POST /api/compliance/cb` - Calculate and store CB
- `GET /api/compliance/adjusted-cb?shipId={id}&year={year}` - Get adjusted CB (after banking)

### Banking

- `GET /api/banking/records?shipId={id}&year={year}` - Get banking records
- `POST /api/banking/bank` - Bank positive CB
  ```json
  { "shipId": "R001", "year": 2024 }
  ```
- `POST /api/banking/apply` - Apply banked surplus
  ```json
  { "shipId": "R001", "year": 2024, "amount": 1000 }
  ```

### Pools

- `POST /api/pools` - Create pool
  ```json
  {
    "year": 2024,
    "members": [
      { "shipId": "R001", "cb": 1000 },
      { "shipId": "R002", "cb": -500 }
    ]
  }
  ```
- `GET /api/pools/:id` - Get pool by ID
- `GET /api/pools?year={year}` - Get pools by year

## 🧮 Business Logic

### Compliance Balance Formula

```
CB = (Target Intensity - Actual Intensity) × Energy in Scope
```

Where:
- Target Intensity (2025) = 89.3368 gCO₂e/MJ (2% below 91.16)
- Energy in Scope ≈ Fuel Consumption × 41,000 MJ/t
- Positive CB = Surplus (compliant)
- Negative CB = Deficit (non-compliant)

### Pool Allocation Algorithm

**Greedy Allocation:**
1. Sort ships by CB (descending)
2. For each surplus ship, transfer CB to deficit ships
3. Continue until all deficits are covered or surplus exhausted

**Validation Rules:**
- ∑ CB before pooling ≥ 0
- Deficit ships cannot exit worse
- Surplus ships cannot exit negative

## 📊 Sample Data

The database is seeded with 5 routes:

| Route ID | Vessel Type | Fuel Type | Year | GHG Intensity | Fuel Consumption | Distance | Total Emissions |
|----------|-------------|-----------|------|---------------|------------------|----------|-----------------|
| R001     | Container   | HFO       | 2024 | 91.0          | 5000 t           | 12000 km | 4500 t          |
| R002     | BulkCarrier | LNG       | 2024 | 88.0          | 4800 t           | 11500 km | 4200 t          |
| R003     | Tanker      | MGO       | 2024 | 93.5          | 5100 t           | 12500 km | 4700 t          |
| R004     | RoRo        | HFO       | 2025 | 89.2          | 4900 t           | 11800 km | 4300 t          |
| R005     | Container   | LNG       | 2025 | 90.5          | 4950 t           | 11900 km | 4400 t          |

R001 is set as the baseline by default.

## 🎨 UI Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Loading States**: Spinners for async operations
- **Error Handling**: User-friendly error messages
- **Data Visualization**: Charts for comparison data
- **Interactive Tables**: Sortable, filterable data tables
- **Form Validation**: Client-side validation for inputs

## 📝 Code Quality

- **TypeScript Strict Mode**: Full type safety
- **ESLint**: Code linting and formatting
- **Prettier**: Consistent code style
- **No Implicit Any**: All types explicitly defined
- **Clean Architecture**: Separation of concerns

## 🔐 Environment Variables

### Backend (.env)

```env
PORT=3001
DATABASE_URL=postgresql://username:password@localhost:5432/fueleu_db
NODE_ENV=development
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001/api
```

## 🚦 Development Workflow

1. **Start PostgreSQL** database
2. **Run backend** with `npm run dev` (port 3001)
3. **Run frontend** with `npm run dev` (port 3000)
4. **Open browser** at `http://localhost:3000`
5. **Make changes** - both servers auto-reload

## 🐛 Troubleshooting

### Database Connection Issues

- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in .env
- Check user permissions on database

### Port Already in Use

```bash
# Kill process on port 3001 (backend)
lsof -ti:3001 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

### Module Not Found

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📚 References

- **FuelEU Maritime Regulation**: (EU) 2023/1805
- **Compliance Balance**: Annex IV
- **Banking**: Article 20
- **Pooling**: Article 21

## 👥 Contributing

1. Follow hexagonal architecture patterns
2. Write tests for new features
3. Run linter before committing: `npm run lint`
4. Keep commits focused and descriptive

## 📄 License

MIT

---

**Built with AI assistance (GitHub Copilot) following hexagonal architecture principles.**

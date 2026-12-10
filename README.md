# OmniJubelio App

A small web app that imports products from [DummyJSON](https://dummyjson.com/docs) into PostgreSQL, then manages products and their stock adjustments.

- **Backend:** Fastify (TypeScript), PostgreSQL via pg-promise, TypeBox schemas, JWT auth with bcrypt
- **Frontend:** Next.js 16 (App Router), Zustand


## Run locally

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (or Docker)

### 1. Database

Using Docker:

```bash
docker run --name omnijubelio-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=omnijubelio \
  -p 5432:5432 -d postgres:16
```

Or create a database in your own PostgreSQL:

```bash
createdb omnijubelio
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

`.env`:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/omnijubelio
JWT_SECRET=replace-with-a-shared-local-secret
APP_PORT=3005
```

Run the migrations (creates the tables, constraints and indexes), then start the server:

In Bash:

```bash
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/omnijubelio
npm run migrate
npm run dev
```

In Windows PowerShell:

```powershell
$env:DATABASE_URL = "postgres://postgres:postgres@localhost:5432/omnijubelio"
npm run migrate
npm run dev
```

The API listens on `http://localhost:3005`.

You can run the unit testing using this scripts:

```bash
npm run test
npm run coverage # for coverage code
```


### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
```

`.env.local`:

```env
API_URL=http://localhost:3005
JWT_SECRET=replace-with-a-shared-local-secret
```

```bash
npm run dev
```

Open `http://localhost:3000`, **register** an account, log in, then click **Import** on the Products page to load the DummyJSON data.


## Concurrency approach

### The problem

Stock is derived from the sum of adjustments, so there is no single stock value to compare-and-swap. Every operation that can reduce stock has to read the current total, check the result, and then write. If two requests do this at the same time, both can read the same total and both can pass the check.

Example: stock is 5 and two requests of `-5` arrive together. Both read 5, both calculate `5 - 5 = 0`, both insert, and the final stock is `-5`. This must never happen.

### The solution

Every operation that changes stock runs in **one database transaction** that first takes a **row lock on the product**:

```sql
SELECT sku FROM products WHERE sku = $1 FOR UPDATE;
```

Only after the lock is held does the transaction calculate the stock, check the rule, and write:

| Operation | Check performed inside the locked transaction |
|---|---|
| Create adjustment | `current stock + qty >= 0` |
| Update adjustment | `current stock - old qty + new qty >= 0` |
| Delete adjustment | `current stock - old qty >= 0` |

If the check fails, the transaction is rolled back and the API returns `409 Insufficient stock`. If the product does not exist, it returns `404`.

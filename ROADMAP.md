# Crypto Manager & P2P Tracker: Technical Roadmap

## 1. Project Objective
To provide a high-performance, secure, and private environment for managing crypto assets. This project solves "Data Fragmentation" by centralizing market news, personal wallet tracking, and precise P2P profit analysis (daily/weekly/monthly) into a single, real-time dashboard.

---

## 2. Detailed Technology Stack & Rationale

| Layer | Technology | Technical Purpose |
| :--- | :--- | :--- |
| **Frontend** | **Next.js 15+ (App Router)** | Uses **React Server Components (RSC)** for instant news rendering and **Server Actions** for secure database mutations without creating manual API endpoints. |
| **Backend/DB** | **Supabase (PostgreSQL)** | Handles **Row Level Security (RLS)** to isolate user data and **Realtime** Postgres changes to push trade updates to the UI instantly. |
| **Caching** | **Upstash Redis** | Essential for storing "hot" market data. Reduces latency and prevents "Rate Limiting" from external Crypto APIs. |
| **Logic Layer** | **CCXT Library** | The industry standard for normalizing P2P trade data across 100+ exchanges. Runs strictly on the server to protect API keys. |
| **State Mgmt** | **TanStack Query v5** | Manages asynchronous state (loading/error) and implements "Stale-While-Revalidate" for a smooth user experience. |
| **Fintech UI** | **Shadcn/UI + Tailwind** | Accessible, dark-mode optimized components designed for data-heavy dashboards. |

---
```text
root/
├── .env.local              # Secrets (Supabase, Upstash, Crypto APIs)
├── supabase/               # DB Migrations & Edge Functions
│   └── migrations/         # SQL scripts for P2P & Wallet tables
├── src/
│   ├── app/                # App Router (Pages & API Routes)
│   │   ├── (auth)/         # Login/Signup logic
│   │   └── (dashboard)/    # Core App (Protected by Middleware)
│   │       ├── news/       # Market news aggregator
│   │       ├── wallet/     # Portfolio management
│   │       └── p2p/        # P2P Ledger & Earnings calculator
│   ├── components/         # Reusable UI components
│   │   ├── ui/             # Shadcn primitives (Buttons, Inputs)
│   │   ├── charts/         # TradingView/Recharts integration
│   │   └── forms/          # Trade entry and Wallet forms
│   ├── lib/                # Shared utilities & Configs
│   │   ├── supabase.ts     # Supabase client initialization
│   │   └── redis.ts        # Upstash connection logic
│   ├── services/           # Server-side API logic (CCXT, CoinGecko)
│   ├── hooks/              # Custom React hooks (useP2P, useMarket)
│   ├── types/              # TypeScript interfaces for Crypto & DB
│   └── utils/              # Helper functions (Formatters, Math)

## 3. File Architecture & Directory Objectives

### 📂 Root Level
* **`.env.local`**: Stores sensitive keys (Supabase URL, Upstash Secret, CCXT keys).
* **`supabase/migrations/`**: **[DB Source of Truth]** Contains the SQL scripts to build your tables and profit-calculation functions.

### 📂 Source Directory (`/src`)
* **`app/(auth)`**: Handles the authentication flow. Isolated to keep login logic separate from the app logic.
* **`app/(dashboard)`**: **[Protected Zone]** Shared layout for the main app. Uses Next.js Middleware to ensure only logged-in users enter.
    * `/news`: Logic for aggregating and filtering global crypto news.
    * `/wallet`: Interface for managing "The coins I bought" (holdings).
    * `/p2p`: The ledger for P2P trading and the "Monthly Earn" engine.
* **`services/`**: **[Server-Only]** Core logic for external APIs. This is the "Security Guard" layer where secret keys live.
* **`lib/`**: Contains "Singletons" (e.g., `redis.ts` and `supabase.ts`). This ensures your app doesn't open too many database connections.
* **`hooks/`**: Custom hooks (e.g., `useP2PCalculator.ts`) that keep your UI components clean by abstracting the math.

---

## 4. The Caching Architecture (Performance Engine)

To maintain a "Live" feel while staying on free API tiers, we implement a **Layered Caching Strategy**.

### The Flow:
1. **Request:** User views a coin price or news feed.
2. **Layer 1 (Redis):** The app checks Upstash Redis for a key (e.g., `price:btc`).
3. **Hit:** If data is < 30s old, it returns instantly (~10ms).
4. **Miss:** If expired, the server fetches from the API (CoinGecko/CryptoPanic).
5. **Update:** The new data is stored in Redis with a Time-To-Live (TTL) and then served to the user.

---

## 5. Key Performance Indicators (KPIs)

To ensure the project is successful, it must hit these technical and functional benchmarks:

### ⚡ Technical KPIs
* **LCP (Largest Contentful Paint):** Dashboard must load in **< 1.2 seconds**.
* **Cache Hit Rate:** **> 85%** of price requests should be served from Redis.
* **Data Freshness:** Market prices must never be older than **60 seconds**.
* **Zero Rounding Errors:** P2P profit must be calculated using `Decimal.js` to avoid floating-point errors (common in JavaScript).

### 💰 Functional KPIs (P2P Trading)
* **Calculation Speed:** Total Monthly Earn should aggregate across 1,000+ trades in **< 200ms**.
* **Sync Accuracy:** 100% match between CCXT exchange data and local Supabase history.
* **Mobile Efficiency:** Recording a P2P trade should take **less than 3 clicks** on a mobile device.

---

## 6. Security Standards
* **Row Level Security (RLS):** Enabled on all tables. Users can only `SELECT/INSERT` where `auth.uid() == user_id`.
* **Environment Isolation:** CCXT API keys must **never** be sent to the browser.
* **Input Validation:** Use **Zod** to validate all trade inputs (Prices/Volumes) to prevent database corruption.
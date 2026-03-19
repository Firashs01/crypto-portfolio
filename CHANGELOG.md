# Changelog

This document acts as a record of changes through the development lifecycle of the Crypto Manager & P2P Tracker.

## [Phase 1: Foundation & Layout] - 2026-03-17

### Added
- Created the project directory architecture encompassing `src/app`, `src/components`, `src/lib`, `src/services`, `src/hooks`, `src/types`, and `src/utils`.
- Scaffolded an initial Next.js Application with App Router, TypeScript, ESLint, and TailwindCSS using npm implementations after avoiding conflicts in `create-next-app`.
- Integrated Shadcn UI components `button`, `card`, `input`, `form`, `label`, `dialog`, `select`, `table`, `tabs`, and `sonner`.
- Configured a base layout in `src/app/layout.tsx` targeting a dark theme.
- Created placeholder pages for `news`, `wallet`, and `p2p` and added a redirect on the root path `/`.
- Generated `src/lib/supabase.ts` singleton for Supabase clients (`@supabase/supabase-js`, `@supabase/ssr`).
- Added Route Middlewares in `src/middleware.ts` to protect data-heavy routes.
- Initialized Supabase PostgreSQL schema with migrations stored in `supabase/migrations/20260317000000_initial_schema.sql` creating the following tables:
  - `profiles`: to store full names and avatars.
  - `wallets`: to record portfolio tracking logic. Uses strict `DECIMAL` values to prevent floating-point calculation issues.
  - `p2p_trades`: to record net profit earnings in P2P transactions. Also enforces `DECIMAL` configurations.
  - Enabled aggressive Row Level Security configurations matching exactly `auth.uid() = id` (or `user_id`).
- Generated Upstash Redis configuration `src/lib/redis.ts` for rapid lookup caching of asset prices.

## [Phase 2: Information Integration] - 2026-03-17

### Added
- Setup `@tanstack/react-query` to handle all client-side data fetching and loading states.
- Created `src/components/providers.tsx` to wrap the Next.js layout with the React Query client.
- Built Server Services caching layer in `src/services/market.ts` integrating Upstash `redis`.
  - Implemented CoinGecko `getTopCoins` fetching logic caching results for `30s`.
  - Implemented CryptoPanic `getMarketNews` fetching logic caching results for `5m`.
- Exposed the `market.ts` services securely to the frontend via App Router API handers:
  - `src/app/api/market/route.ts`
  - `src/app/api/news/route.ts`
- Migrated `src/app/news/page.tsx` entirely to house the active `MarketTable` (Top Assets) and `NewsFeed` (Latest News).
- Developed the `MarketTable` component in `src/components/market-table.tsx` with sorting, percentage changes, and price normalization. 
- Developed the `NewsFeed` component in `src/components/news-feed.tsx` using Shadcn `Card` and `Badge` implementing UI parsing for Bullish/Bearish sentiment tracking.

## [Phase 3: Wallet & Asset Tracking] - 2026-03-18

### Added
- Created `/wallet` interface using Shadcn Table and Card components for tracking personal portfolio.
- Added `AddAssetModal` with Shadcn Form and Zod validation allowing users to authentically insert new holdings.
- Developed the `PortfolioSummary` component calculating Aggregate Portfolio Value and All-Time ROI using Decimal.js.
- Implemented Supabase Server Actions in `src/app/actions/wallet.ts` to perform strict RLS-secured Insert/Select on the `wallets` table.
- Upgraded `src/services/market.ts` with `getCoinsByIds` exposed by a Server Action, fetching specific holding prices cache-backed by Upstash.
- Created `useWallet` React hook utilizing TanStack Query for seamless client-side caching and optimistic UI updates upon asset entry.
- Implemented `/login` and `/signup` interface with shared tabbed layout and premium dark aesthetics.
- Added Authentication Server Actions (`signIn`, `signUp`, `signOut`) using Supabase Auth SSR.
- Integrated `sonner` notifications globally for authentication and asset management feedback.

## [Phase 4: Pro Auth Flow] - 2026-03-18

### Added
- Refactored authentication to a professional standard, adhering to modern "Fintech" aesthetics with soft glows and a dark theme.
- Extracted shared `AuthLayout` wrapper for `/login`, `/signup`, and `/forgot-password` pages ensuring consistent framing.
- Integrated `React Hook Form` alongside `zod` schemas for instantaneous client-side validation of forms.
- Replaced basic passwords fields with visibility toggle buttons (eye icons).
- Linked loading indicator spinners onto primary submission buttons during `supabase.auth` calls.
- Introduced "Continue with Google" and "Continue with GitHub" OAuth integration points to forms.
- Updated `supabase.auth.signUp` caller to capture and map `full_name` properly into the `options.data` parameter for server-side persistence.
- Created robust standalone views for Login, Signup, and Forgot Password enhancing modularity from previous tabs based structure.
- Redesigned Auth layout fixing primitive geometry with multi-layer drop shadows, professional typography, and fixed oversized Google icon in the Social forms.
- Re-architected Auth inputs into integrated cards with rounded corners, subtle focus-visible loops, and adjusted placeholders to be muted and distraction-free.



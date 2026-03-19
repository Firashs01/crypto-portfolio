-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES TABLE
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  full_name text,
  avatar_url text
);

-- WALLETS TABLE
create table public.wallets (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  coin_id text not null, -- e.g., 'bitcoin', 'ethereum'
  quantity decimal not null check (quantity > 0),
  purchase_price decimal not null check (purchase_price > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- P2P TRADES TABLE
create table public.p2p_trades (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  trade_type text not null check (trade_type in ('buy', 'sell')),
  fiat_amount decimal not null check (fiat_amount > 0),
  crypto_amount decimal not null check (crypto_amount > 0),
  exchange_rate decimal not null check (exchange_rate > 0),
  net_profit decimal, -- Will be calculated/stored for sell side
  exchange_platform text not null, -- e.g., 'Binance P2P', 'Bybit'
  trade_date timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SET UP ROW LEVEL SECURITY (RLS)

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.p2p_trades enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);
create policy "Users can insert their own profile." on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);

-- Wallets Policies
create policy "Users can view own wallets." on public.wallets
  for select using (auth.uid() = user_id);
create policy "Users can insert own wallets." on public.wallets
  for insert with check (auth.uid() = user_id);
create policy "Users can update own wallets." on public.wallets
  for update using (auth.uid() = user_id);
create policy "Users can delete own wallets." on public.wallets
  for delete using (auth.uid() = user_id);

-- P2P Trades Policies
create policy "Users can view own trades." on public.p2p_trades
  for select using (auth.uid() = user_id);
create policy "Users can insert own trades." on public.p2p_trades
  for insert with check (auth.uid() = user_id);
create policy "Users can update own trades." on public.p2p_trades
  for update using (auth.uid() = user_id);
create policy "Users can delete own trades." on public.p2p_trades
  for delete using (auth.uid() = user_id);

-- FUNCTION: Formatted Update triggers
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger handle_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger handle_updated_at
  before update on public.wallets
  for each row execute function public.handle_updated_at();

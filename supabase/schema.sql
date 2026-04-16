-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Posiciones
create table positions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  name text not null,
  type text check (type in ('Fondo', 'ETF', 'Acción')),
  broker text,
  buy_price numeric not null,
  current_price numeric,
  units numeric not null,
  purchase_date date,
  ticker text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Historial de precios (para el gráfico de evolución)
create table price_history (
  id uuid primary key default gen_random_uuid(),
  position_id uuid references positions(id) on delete cascade,
  price numeric not null,
  recorded_at timestamptz default now()
);

-- Indexes for performance
create index idx_positions_user_id on positions(user_id);
create index idx_positions_type on positions(type);
create index idx_positions_broker on positions(broker);
create index idx_price_history_position_id on price_history(position_id);
create index idx_price_history_recorded_at on price_history(recorded_at);

-- Row Level Security (RLS)
alter table positions enable row level security;
alter table price_history enable row level security;

-- Policies for positions
create policy "Users can view their own positions"
  on positions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own positions"
  on positions for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own positions"
  on positions for update
  using (auth.uid() = user_id);

create policy "Users can delete their own positions"
  on positions for delete
  using (auth.uid() = user_id);

-- Policies for price_history
create policy "Users can view their own price history"
  on price_history for select
  using (
    exists (
      select 1 from positions
      where positions.id = price_history.position_id
      and positions.user_id = auth.uid()
    )
  );

create policy "Users can insert price history for their positions"
  on price_history for insert
  with check (
    exists (
      select 1 from positions
      where positions.id = price_history.position_id
      and positions.user_id = auth.uid()
    )
  );

-- Function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger to auto-update updated_at
create trigger update_positions_updated_at
  before update on positions
  for each row
  execute function update_updated_at_column();

-- Run this whole file once in the Supabase SQL editor.

create table if not exists stations (
  id text primary key,
  name text not null,
  slots int[] not null,
  distance_miles numeric default 0.5
);

insert into stations (id, name, slots, distance_miles) values
  ('st0', '5th & Maple', array[88,34,100,61,12], 0.4),
  ('st1', 'Union Station', array[70,45,90,20,55], 0.6),
  ('st2', 'Riverside Park', array[15,80,60,95,40], 0.9),
  ('st3', 'Oak & 12th', array[100,25,70,50,10], 0.3),
  ('st4', 'Harbor Point', array[60,60,30,85,20], 1.1),
  ('st5', 'Central Market', array[40,90,75,15,65], 0.5)
on conflict (id) do nothing;

create table if not exists swaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  station_id text references stations(id),
  station_name text not null,
  created_at timestamptz default now()
);

alter table stations enable row level security;
alter table swaps enable row level security;

create policy "Anyone can read stations"
  on stations for select
  using (true);

create policy "Anyone signed in can update stations"
  on stations for update
  using (auth.role() = 'authenticated');

create policy "Users can read their own swaps"
  on swaps for select
  using (auth.uid() = user_id);

create policy "Users can insert their own swaps"
  on swaps for insert
  with check (auth.uid() = user_id);

-- Supabase Database Setup for Chat History Feature
-- Run this SQL in your Supabase SQL Editor

-- Create the chat_history table
create table if not exists chat_history (
  id uuid default gen_random_uuid() primary key,
  user_email text not null,
  team_id text not null,
  team_name text not null,
  content_type text not null,
  topic text not null,
  key_points text,
  generated_text text not null,
  mode text not null, -- 'ai' or 'manual'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add index for faster queries
create index if not exists idx_chat_history_user_team 
  on chat_history(user_email, team_id, created_at desc);

-- Enable Row Level Security (RLS)
alter table chat_history enable row level security;

-- Drop existing policies if they exist (for re-running this script)
drop policy if exists "Enable read access for all users" on chat_history;
drop policy if exists "Enable insert access for all users" on chat_history;
drop policy if exists "Enable delete access for all users" on chat_history;

-- Simple policies that allow anon access (since app doesn't use auth.users)
-- Note: In production, you should implement proper authentication
create policy "Enable read access for all users"
  on chat_history for select
  using (true);

create policy "Enable insert access for all users"
  on chat_history for insert
  with check (true);

create policy "Enable delete access for all users"
  on chat_history for delete
  using (true);

-- Grant permissions
grant usage on schema public to anon, authenticated;
grant all on chat_history to anon, authenticated;

-- Verify table creation
select 'Chat history table created successfully!' as status;

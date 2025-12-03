# Quick Setup Guide for Chat History Feature

## Step 1: Run SQL Script in Supabase

1. **Open Supabase Dashboard**
   - Go to your Supabase project: https://supabase.com/dashboard
   - Select your project

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Copy and Paste SQL Script**
   - Open the file: `supabase_setup.sql`
   - Copy ALL the content
   - Paste it into the Supabase SQL Editor

4. **Run the Script**
   - Click the "Run" button (or press Ctrl+Enter / Cmd+Enter)
   - You should see: "Chat history table created successfully!"

## Step 2: Verify Table Creation

1. Go to "Table Editor" in Supabase
2. You should see a new table called `chat_history`
3. It should have these columns:
   - id (uuid)
   - user_email (text)
   - team_id (text)
   - team_name (text)
   - content_type (text)
   - topic (text)
   - key_points (text)
   - generated_text (text)
   - mode (text)
   - created_at (timestamp)

## Step 3: Test the Feature

1. Go to your app: http://localhost:5173
2. Navigate to any team section (Product & Tech, Sales, Marketing, or Delivery)
3. Generate some content or type manually
4. Click the **"Save Chat"** button (green button)
5. You should see "Saved!" confirmation
6. Click the **"History"** button to view your saved chats

## Troubleshooting

### Error: "Failed to save chat"
- Make sure you ran the SQL script in Supabase
- Check that the `chat_history` table exists
- Verify your `.env` file has correct Supabase credentials

### Error: "relation chat_history does not exist"
- The table wasn't created - run the SQL script again

### Can't see saved chats
- Check the browser console for errors
- Verify the table has data by checking in Supabase Table Editor

## Important Notes

> **Security Note**: The current setup allows all users to see all chats. This is intentional for development. In production, you should implement proper user authentication and update the RLS policies to filter by authenticated user.

The app filters chats by `user_email` on the client side, but the database currently allows access to all records.

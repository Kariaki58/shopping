# Working with Email Confirmation Enabled

## The Challenge
You want to keep email confirmation enabled (good for security!), but you're hitting Supabase's email rate limits during development.

## Solutions

### Solution 1: Manual Email Confirmation (Recommended for Development)

When you hit the rate limit but the account is created:

1. **Go to Supabase Dashboard**
   - https://supabase.com/dashboard
   - Select your project

2. **Navigate to Users**
   - Go to **Authentication** → **Users**
   - Find the user by email address

3. **Manually Confirm**
   - Click on the user
   - Click **"Confirm email"** button
   - User can now log in!

### Solution 2: Wait for Rate Limit Reset

- Wait **1 hour** for the rate limit to reset
- Then check your email for the confirmation link
- Click the link to confirm your account

### Solution 3: Use Different Email Addresses

For testing, use different emails:
- `test1@example.com`
- `test2@example.com`
- `test3@example.com`

Each email has its own rate limit.

### Solution 4: Use Supabase Local Development

Supabase CLI allows local development without rate limits:

```bash
# Install Supabase CLI
npm install -g supabase

# Initialize local Supabase
supabase init

# Start local Supabase
supabase start

# Use local credentials in your .env.local
```

### Solution 5: Custom SMTP Server

For production, configure a custom SMTP server in Supabase:
- Go to **Project Settings** → **Auth** → **SMTP Settings**
- Configure your own email server (SendGrid, Mailgun, etc.)
- Higher rate limits, more control

## How the App Handles It

The app now:
1. ✅ Still creates the user account even if email fails
2. ✅ Creates the vendor profile
3. ✅ Shows instructions for manual confirmation
4. ✅ Allows you to log in after manual confirmation

## Workflow

1. **Sign up** → Account created (even if email fails)
2. **Manual confirmation** → Via Supabase Dashboard
3. **Log in** → Everything works!

## For Production

In production with email confirmation enabled:
- Users will receive confirmation emails normally
- Rate limits are higher on paid plans
- Custom SMTP provides unlimited emails
- This is the secure, recommended approach


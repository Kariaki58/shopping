# Fix for "Email Rate Limit Exceeded" Error

## What This Error Means

Supabase has rate limits on sending emails. If you've been testing signups multiple times, you may hit this limit. The free tier typically allows:
- 3 emails per hour per recipient
- 4 emails per hour per IP address

## Solutions

### Solution 1: Disable Email Confirmation (Recommended for Development)

This is the **best solution for development**:

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Settings**
3. Find **"Enable email confirmations"**
4. **Turn it OFF** (disable it)
5. Click **Save**

Now when users sign up, they'll be automatically confirmed and can log in immediately without waiting for an email.

### Solution 2: Wait for Rate Limit to Reset

- Wait **1 hour** for the rate limit to reset
- Or wait **24 hours** for a complete reset

### Solution 3: Use Different Email Addresses

If you're testing, use different email addresses:
- `test1@example.com`
- `test2@example.com`
- `test3@example.com`
- etc.

### Solution 4: Use Supabase's Test Mode

For local development, you can use Supabase's local development setup which doesn't have email rate limits.

### Solution 5: Upgrade Your Supabase Plan

If you need higher email limits:
- Pro plan: 30 emails/hour per recipient
- Team plan: 100 emails/hour per recipient

## For Production

In production, you should:
1. Keep email confirmation enabled for security
2. Implement proper error handling
3. Show user-friendly messages
4. Consider using a custom SMTP server for higher limits

## Quick Fix Right Now

**The fastest solution is to disable email confirmation:**

1. Supabase Dashboard → Authentication → Settings
2. Disable "Enable email confirmations"
3. Save
4. Try signing up again

The signup will work immediately without sending any emails!


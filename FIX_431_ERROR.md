# Fix for HTTP 431 Error (Request Header Fields Too Large)

## What is HTTP 431?

HTTP 431 means "Request Header Fields Too Large". This happens when:
- Cookies are too large
- Too many cookies are being sent
- Cookie headers exceed server limits (typically 8-16KB)

## Common Causes

1. **Cookie Accumulation**: Supabase auth cookies accumulating over time
2. **Large Cookie Values**: JWT tokens or session data being too large
3. **Multiple Cookie Sets**: Middleware setting cookies multiple times per request

## Fixes Applied

### 1. **Optimized Middleware Cookie Handling**
   - Only create new response when cookies need to be set
   - Properly scope cookies with path and maxAge
   - Prevent unnecessary cookie operations

### 2. **Excluded API Routes from Middleware**
   - API routes don't need cookie refresh
   - Reduces unnecessary middleware execution

## Immediate Solutions

### Solution 1: Clear Browser Cookies (Quick Fix)

1. **Open Browser DevTools** (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Click **Cookies** → Your domain
4. **Delete all cookies** for your domain
5. Refresh the page

### Solution 2: Clear Cookies via Browser Settings

1. **Chrome**: Settings → Privacy → Clear browsing data → Cookies
2. **Firefox**: Settings → Privacy → Clear Data → Cookies
3. **Safari**: Preferences → Privacy → Manage Website Data → Remove All

### Solution 3: Use Incognito/Private Mode

- Open a new incognito/private window
- This starts with a clean cookie state
- Test if the issue persists

### Solution 4: Check Cookie Size

Run this in browser console:
```javascript
// Check total cookie size
document.cookie.split(';').reduce((total, cookie) => {
  return total + cookie.length;
}, 0);
```

If it's over 4KB, that's likely the issue.

## Prevention

The middleware has been optimized to:
- ✅ Only set cookies when necessary
- ✅ Properly scope cookies
- ✅ Set appropriate maxAge
- ✅ Avoid duplicate cookie operations

## If Problem Persists

1. **Check Supabase Settings**:
   - Go to Supabase Dashboard → Settings
   - Check if there are any custom cookie settings

2. **Check Server Configuration**:
   - If using a reverse proxy (nginx, etc.), increase header size limits
   - Default is usually 4KB-8KB, increase to 16KB if needed

3. **Monitor Cookie Count**:
   - Check how many Supabase cookies are being set
   - Should be 2-4 cookies max

4. **Clear All Site Data**:
   - In browser DevTools → Application → Clear storage
   - Clear everything and try again

## Testing

After clearing cookies:
1. Try logging in again
2. Check if 431 error is gone
3. Monitor cookie count in DevTools
4. Should see only necessary Supabase auth cookies


# Update Environment Variable to Use Nginx Proxy

## Problem
Your `.env` or `.env.local` file has:
```
VITE_API_BASE_URL=http://172.16.255.206:3000
```

This bypasses nginx and goes directly to the backend, so cookies won't work properly.

## Solution

### Option 1: Use Nginx Proxy (Recommended)
Update your `.env.local` or `.env` file to:

```env
# Use nginx proxy on port 443 (HTTPS)
VITE_API_BASE_URL=https://172.16.255.206:443
```

Or if using localhost:
```env
VITE_API_BASE_URL=https://localhost:443
```

### Option 2: Remove the Variable (Auto-detect)
Remove or comment out `VITE_API_BASE_URL` from your `.env` file:

```env
# VITE_API_BASE_URL=http://172.16.255.206:3000
```

This will let the code auto-detect and use: `https://${hostname}:443`

## After Making Changes

1. **Restart your frontend dev server** (stop with Ctrl+C and run `npm run dev` again)
2. Check browser console - you should see:
   ```
   ✅ [API Client] Using nginx proxy API URL: https://172.16.255.206:443
   ```
3. Check backend logs - you should see:
   ```
   🔵 [Login] X-Forwarded-Proto: https  ← Not "undefined"
   🔵 [Login] Cookie options: { secure: true, sameSite: 'none', ... }
   ```

## Notes
- If accessing via IP (`172.16.255.206`), use that IP in the URL
- If accessing via `localhost`, use `localhost` in the URL
- The nginx proxy will forward requests to the backend on port 3000 with proper HTTPS headers

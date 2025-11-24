# Quick Start Guide

Get authentication running in your Cloudflare Worker in under 5 minutes! ⚡️

## Step 1: Install the SDK

```bash
npm install @rownd/cloudflare
```

## Step 2: Get Your Credentials

1. Sign up at [Rownd.io](https://app.rownd.io)
2. Create a new application
3. Copy your `App Key` and `App Secret`

## Step 3: Create Your Worker

Create a new file `src/index.ts`:

```typescript
import { RowndAuth } from '@rownd/cloudflare';

const auth = new RowndAuth({
  appKey: 'YOUR_APP_KEY',
  appSecret: 'YOUR_APP_SECRET',
});

export default {
  async fetch(request: Request): Promise<Response> {
    // Get auth context
    const authContext = await auth.authenticate(request);

    // Check if user is authenticated
    if (!authContext.isAuthenticated) {
      return new Response('Please log in', { status: 401 });
    }

    // Access user info
    const { user } = authContext;

    return new Response(`Hello, ${user?.email}! Your ID is ${user?.userId}`);
  },
};
```

## Step 4: Deploy

### Option A: Deploy with Wrangler (Recommended)

1. Install Wrangler:
```bash
npm install -g wrangler
```

2. Login to Cloudflare:
```bash
wrangler login
```

3. Create `wrangler.toml`:
```toml
name = "my-worker"
main = "src/index.ts"
compatibility_date = "2024-01-01"
```

4. Set secrets:
```bash
wrangler secret put ROWND_APP_KEY
wrangler secret put ROWND_APP_SECRET
```

5. Deploy:
```bash
wrangler deploy
```

### Option B: Test Locally First

```bash
wrangler dev
```

Then open http://localhost:8787 in your browser.

## Step 5: Test Your Worker

### Get a Token

Use your auth provider to get a JWT token. For Rownd, you can:
1. Use the [Rownd Dashboard](https://app.rownd.io) to generate a test token
2. Integrate Rownd's sign-in in your frontend
3. Use the Rownd API to authenticate

### Make an Authenticated Request

```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  https://your-worker.workers.dev
```

Expected response:
```
Hello, user@example.com! Your ID is user_123abc
```

## Next Steps

### Add Multiple Routes

```typescript
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Public route
    if (url.pathname === '/') {
      return new Response('Welcome!');
    }

    // Protected route
    if (url.pathname === '/profile') {
      return auth.requireAuth()(request, async (req, authContext) => {
        return new Response(`Profile: ${authContext.user?.email}`);
      });
    }

    return new Response('Not found', { status: 404 });
  },
};
```

### Use Environment Variables

Update your worker to use environment variables:

```typescript
interface Env {
  ROWND_APP_KEY: string;
  ROWND_APP_SECRET: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const auth = new RowndAuth({
      appKey: env.ROWND_APP_KEY,
      appSecret: env.ROWND_APP_SECRET,
    });

    // ... rest of your code
  },
};
```

### Add Role-Based Access

```typescript
return auth.requireAuth()(request, async (req, authContext) => {
  const role = authContext.user?.data?.role;

  if (role !== 'admin') {
    return new Response('Forbidden', { status: 403 });
  }

  return new Response('Admin dashboard');
});
```

## Common Issues

### 401 Unauthorized
- Check that your JWT token is valid and not expired
- Verify the token is in the `Authorization: Bearer <token>` header
- Ensure your app key and secret are correct

### 500 Internal Server Error
- Check the Cloudflare Workers logs: `wrangler tail`
- Verify your JWKS URL is accessible
- Ensure the token signature algorithm is supported (RS256 or ES256)

### Slow First Request
- The first request fetches and caches the JWKS keys
- Subsequent requests use the cached keys and are <1ms
- This is normal and only happens once per edge location

## Resources

- 📚 [Full Documentation](../README.md)
- 🎨 [Examples](../examples/)
- 🌐 [Rownd Documentation](https://docs.rownd.io)
- 💬 [Get Help on Discord](https://discord.gg/rownd)

## What's Next?

Check out the [examples directory](../examples/) for more advanced use cases:
- Role-based access control
- Permission checking
- Rate limiting
- Framework integrations (Hono, itty-router)

Happy coding! 🚀

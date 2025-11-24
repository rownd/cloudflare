# Examples

This directory contains example implementations showing different ways to use the Rownd Cloudflare Auth SDK.

## Examples

### 1. `basic-worker.ts`
The simplest possible implementation. Shows how to authenticate a request and return user information.

**Use this when**: You have a simple worker and just need basic authentication.

### 2. `middleware-worker.ts`
Demonstrates the middleware pattern with `requireAuth()` and `withAuth()` helpers for different route types.

**Use this when**: You have multiple routes with different authentication requirements (public, protected, optional).

### 3. `advanced-worker.ts`
Shows advanced patterns including:
- Role-based access control (RBAC)
- Permission checking
- Rate limiting
- Custom JWT claims validation
- Cookie-based authentication

**Use this when**: You need fine-grained authorization beyond simple authentication.

### 4. `hono-integration.ts`
Integration example with the [Hono](https://hono.dev/) web framework.

**Use this when**: You're building a more complex API with a routing framework.

## Running Examples

### Option 1: Using Wrangler (Recommended)

1. Install Wrangler:
```bash
npm install -g wrangler
```

2. Create a `wrangler.toml`:
```toml
name = "my-auth-worker"
main = "examples/basic-worker.ts"
compatibility_date = "2024-01-01"
```

3. Run locally:
```bash
wrangler dev
```

4. Deploy to Cloudflare:
```bash
wrangler deploy
```

### Option 2: Using Miniflare

1. Install Miniflare:
```bash
npm install -D miniflare
```

2. Run:
```bash
npx miniflare examples/basic-worker.ts
```

## Configuration

Before running any example, make sure to replace the placeholder credentials:

```typescript
const auth = new RowndAuth({
  appKey: 'YOUR_APP_KEY',      // Replace with your actual app key
  appSecret: 'YOUR_APP_SECRET', // Replace with your actual app secret
});
```

## Testing with curl

### Get a test token
```bash
# This would come from your auth provider (Rownd, Auth0, etc.)
TOKEN="your-jwt-token-here"
```

### Test authenticated request
```bash
curl -H "Authorization: Bearer $TOKEN" https://your-worker.workers.dev/api/protected
```

### Test unauthenticated request
```bash
curl https://your-worker.workers.dev/api/protected
# Returns 401 Unauthorized
```

### Test optional auth endpoint
```bash
# Without token
curl https://your-worker.workers.dev/api/profile
# Returns guest message

# With token
curl -H "Authorization: Bearer $TOKEN" https://your-worker.workers.dev/api/profile
# Returns user profile
```

## Next Steps

- Read the [main README](../README.md) for full API documentation
- Check out [Rownd's documentation](https://docs.rownd.io) for authentication setup
- Explore [Cloudflare Workers docs](https://developers.cloudflare.com/workers/) for deployment options

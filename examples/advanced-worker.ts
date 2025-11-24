/**
 * Advanced Cloudflare Worker with Custom Authorization
 *
 * This example shows how to implement custom authorization logic,
 * role-based access control, and API key validation.
 */

import { RowndAuth, AuthContext } from '@rownd/cloudflare';

const auth = new RowndAuth({
  appKey: 'YOUR_APP_KEY',
  appSecret: 'YOUR_APP_SECRET',
  authCookie: 'session_token', // Also check cookies
});

/**
 * Custom middleware to check for admin role
 */
async function requireAdmin(
  request: Request,
  handler: (req: Request, auth: AuthContext) => Promise<Response>
): Promise<Response> {
  return auth.requireAuth()(request, async (req, authContext) => {
    const { user } = authContext;

    // Check if user has admin role
    const role = user?.data?.role || user?.claims?.role;
    if (role !== 'admin') {
      return new Response('Forbidden: Admin access required', {
        status: 403,
        headers: { 'Content-Type': 'text/plain' },
      });
    }

    return handler(req, authContext);
  });
}

/**
 * Custom middleware to check for specific permissions
 */
async function requirePermission(
  permission: string,
  request: Request,
  handler: (req: Request, auth: AuthContext) => Promise<Response>
): Promise<Response> {
  return auth.requireAuth()(request, async (req, authContext) => {
    const { user } = authContext;

    // Check if user has the required permission
    const permissions = user?.data?.permissions || user?.claims?.permissions || [];
    if (!permissions.includes(permission)) {
      return new Response(`Forbidden: Missing permission '${permission}'`, {
        status: 403,
        headers: { 'Content-Type': 'text/plain' },
      });
    }

    return handler(req, authContext);
  });
}

/**
 * Rate limiting helper
 */
const rateLimits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string, maxRequests: number = 100, windowMs: number = 60000): boolean {
  const now = Date.now();
  const userLimit = rateLimits.get(userId);

  if (!userLimit || userLimit.resetAt < now) {
    rateLimits.set(userId, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (userLimit.count >= maxRequests) {
    return false;
  }

  userLimit.count++;
  return true;
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Public API endpoint
    if (url.pathname === '/api/public') {
      return new Response(
        JSON.stringify({
          message: 'This is a public endpoint',
          timestamp: new Date().toISOString(),
        }),
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Standard authenticated endpoint
    if (url.pathname === '/api/user/profile') {
      return auth.requireAuth()(request, async (req, authContext) => {
        const { user } = authContext;

        return new Response(
          JSON.stringify({
            userId: user?.userId,
            email: user?.email,
            data: user?.data,
          }),
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );
      });
    }

    // Admin-only endpoint
    if (url.pathname === '/api/admin/users') {
      return requireAdmin(request, async (req, authContext) => {
        // Fetch and return all users (example)
        return new Response(
          JSON.stringify({
            message: 'Admin: List of all users',
            requestedBy: authContext.user?.userId,
          }),
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );
      });
    }

    // Permission-based endpoint
    if (url.pathname === '/api/data/write') {
      return requirePermission('data:write', request, async (req, authContext) => {
        return new Response(
          JSON.stringify({
            message: 'Data written successfully',
            writtenBy: authContext.user?.userId,
          }),
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );
      });
    }

    // Rate-limited endpoint
    if (url.pathname === '/api/rate-limited') {
      return auth.requireAuth()(request, async (req, authContext) => {
        const { user } = authContext;

        if (!checkRateLimit(user!.userId, 10, 60000)) {
          return new Response('Rate limit exceeded', {
            status: 429,
            headers: {
              'Content-Type': 'text/plain',
              'Retry-After': '60',
            },
          });
        }

        return new Response(
          JSON.stringify({
            message: 'Rate limited endpoint',
            userId: user?.userId,
          }),
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );
      });
    }

    // Custom claims validation
    if (url.pathname === '/api/enterprise') {
      return auth.requireAuth()(request, async (req, authContext) => {
        const { user } = authContext;

        // Check for enterprise tier in JWT claims
        const tier = user?.claims?.tier || user?.data?.tier;
        if (tier !== 'enterprise') {
          return new Response('Forbidden: Enterprise tier required', {
            status: 403,
            headers: { 'Content-Type': 'text/plain' },
          });
        }

        // Check token audience
        if (!user?.claims?.aud?.includes('enterprise-api')) {
          return new Response('Invalid token audience', {
            status: 403,
            headers: { 'Content-Type': 'text/plain' },
          });
        }

        return new Response(
          JSON.stringify({
            message: 'Welcome to the enterprise API',
            features: ['advanced-analytics', 'priority-support', 'custom-integrations'],
          }),
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );
      });
    }

    return new Response('Not Found', { status: 404 });
  },
};

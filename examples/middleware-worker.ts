/**
 * Cloudflare Worker with Middleware Pattern
 *
 * This example demonstrates using the built-in middleware helpers
 * for cleaner route handling.
 */

import { RowndAuth } from '@rownd/cloudflare';

const auth = new RowndAuth({
  appKey: 'YOUR_APP_KEY',
  appSecret: 'YOUR_APP_SECRET',
});

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Public endpoint - no auth required
    if (url.pathname === '/') {
      return new Response('Public API - No authentication required');
    }

    // Health check - no auth required
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok' }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Protected endpoint - authentication required
    if (url.pathname === '/api/protected') {
      return auth.requireAuth()(request, async (req, authContext) => {
        return new Response(
          JSON.stringify({
            message: 'This is protected data',
            user: authContext.user,
          }),
          {
            headers: { 'Content-Type': 'application/json' },
          }
        );
      });
    }

    // Optional auth endpoint - works for both authenticated and anonymous users
    if (url.pathname === '/api/profile') {
      return auth.withAuth()(request, async (req, authContext) => {
        if (authContext.isAuthenticated) {
          return new Response(
            JSON.stringify({
              authenticated: true,
              profile: {
                userId: authContext.user?.userId,
                email: authContext.user?.email,
                data: authContext.user?.data,
              },
            }),
            {
              headers: { 'Content-Type': 'application/json' },
            }
          );
        }

        return new Response(
          JSON.stringify({
            authenticated: false,
            message: 'Please log in to view your profile',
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

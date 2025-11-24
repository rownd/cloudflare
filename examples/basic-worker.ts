/**
 * Basic Cloudflare Worker with Rownd Authentication
 *
 * This example shows the simplest way to add authentication to a worker.
 */

import { RowndAuth } from '@rownd/cloudflare';

const auth = new RowndAuth({
  appKey: 'YOUR_APP_KEY',
  appSecret: 'YOUR_APP_SECRET',
});

export default {
  async fetch(request: Request): Promise<Response> {
    const authContext = await auth.authenticate(request);

    if (!authContext.isAuthenticated) {
      return new Response('Unauthorized', {
        status: 401,
        headers: {
          'Content-Type': 'text/plain',
          'WWW-Authenticate': 'Bearer',
        },
      });
    }

    const { user } = authContext;

    return new Response(
      JSON.stringify({
        message: 'Welcome!',
        userId: user?.userId,
        email: user?.email,
        data: user?.data,
      }),
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  },
};

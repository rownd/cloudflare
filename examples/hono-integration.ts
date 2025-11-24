/**
 * Cloudflare Worker with Hono Framework Integration
 *
 * This example shows how to integrate Rownd Auth with the Hono framework.
 * Install Hono: npm install hono
 */

import { Hono } from 'hono';
import { RowndAuth, AuthContext } from '@rownd/cloudflare';

const app = new Hono();

const auth = new RowndAuth({
    appKey: 'YOUR_APP_KEY',
    appSecret: 'YOUR_APP_SECRET',
});

/**
 * Custom Hono middleware for authentication
 */
const authMiddleware = async (c: any, next: any) => {
    const authContext = await auth.authenticate(c.req.raw);

    if (!authContext.isAuthenticated) {
        return c.json({ error: 'Unauthorized' }, 401);
    }

    // Store auth context in Hono context
    c.set('auth', authContext);
    c.set('user', authContext.user);

    await next();
};

/**
 * Optional auth middleware (doesn't reject unauthenticated)
 */
const optionalAuthMiddleware = async (c: any, next: any) => {
    const authContext = await auth.authenticate(c.req.raw);
    c.set('auth', authContext);
    c.set('user', authContext.user);
    await next();
};

// Public routes
app.get('/', (c) => {
    return c.text('Welcome to the API!');
});

app.get('/health', (c) => {
    return c.json({ status: 'healthy', timestamp: Date.now() });
});

// Optional auth route
app.get('/api/welcome', optionalAuthMiddleware, (c) => {
    const auth: AuthContext = c.get('auth');

    if (auth.isAuthenticated) {
        return c.json({
            message: `Welcome back, ${auth.user?.email}!`,
            userId: auth.user?.userId,
        });
    }

    return c.json({
        message: 'Welcome, guest! Please sign in for a personalized experience.',
    });
});

// Protected routes - use authMiddleware
app.use('/api/protected/*', authMiddleware);

app.get('/api/protected/profile', (c) => {
    const user = c.get('user');

    return c.json({
        profile: {
            userId: user.userId,
            email: user.email,
            data: user.data,
        },
    });
});

app.post('/api/protected/update', async (c) => {
    const user = c.get('user');
    const body = await c.req.json();

    // Update user data (example)
    return c.json({
        message: 'Profile updated successfully',
        userId: user.userId,
        updates: body,
    });
});

app.get('/api/protected/settings', (c) => {
    const user = c.get('user');

    return c.json({
        settings: {
            userId: user.userId,
            notifications: true,
            theme: 'dark',
        },
    });
});

// Admin routes with role check
app.use('/api/admin/*', authMiddleware, async (c, next) => {
    const user = c.get('user');
    const role = user?.data?.role || user?.claims?.role;

    if (role !== 'admin') {
        return c.json({ error: 'Forbidden: Admin access required' }, 403);
    }

    await next();
});

app.get('/api/admin/users', (c) => {
    return c.json({
        users: [
            { id: '1', email: 'user1@example.com' },
            { id: '2', email: 'user2@example.com' },
        ],
    });
});

app.delete('/api/admin/users/:id', (c) => {
    const userId = c.req.param('id');

    return c.json({
        message: `User ${userId} deleted successfully`,
    });
});

// Error handling
app.onError((err, c) => {
    console.error('Error:', err);
    return c.json(
        {
            error: 'Internal Server Error',
            message: err.message,
        },
        500
    );
});

// 404 handler
app.notFound((c) => {
    return c.json({ error: 'Not Found' }, 404);
});

export default app;

import type {
    RowndAuthConfig,
    AuthenticatedUser,
    AuthContext,
    JWKS,
    JWK,
} from './types';
import { decodeJWT, verifyJWT, fetchJWKS, findJWK } from './jwt';

const DEFAULT_JWKS_URL = 'https://api.rownd.io/.well-known/jwks.json';
const DEFAULT_JWKS_CACHE_TTL = 3600; // 1 hour
const DEFAULT_TOKEN_CACHE_TTL = 300; // 5 minutes

/**
 * Main authentication class for Cloudflare Workers
 */
export class RowndAuth {
    private config: Required<RowndAuthConfig>;
    private jwksCache?: Cache;
    private tokenCache?: Cache;

    constructor(config: RowndAuthConfig) {
        this.config = {
            appKey: config.appKey,
            appSecret: config.appSecret,
            jwksUrl: config.jwksUrl || DEFAULT_JWKS_URL,
            jwksCacheTtl: config.jwksCacheTtl || DEFAULT_JWKS_CACHE_TTL,
            tokenCacheTtl: config.tokenCacheTtl || DEFAULT_TOKEN_CACHE_TTL,
            authHeader: config.authHeader || 'authorization',
            authCookie: config.authCookie || 'session_token',
        };
    }

    /**
     * Initialize caches (should be called once per request)
     */
    private async initCaches(): Promise<void> {
        if (!this.jwksCache) {
            this.jwksCache = await caches.open('rownd-jwks-cache');
        }
        if (!this.tokenCache) {
            this.tokenCache = await caches.open('rownd-token-cache');
        }
    }

    /**
     * Extract token from request
     */
    private extractToken(request: Request): string | null {
        // Try to get from Authorization header
        const authHeader = request.headers.get(this.config.authHeader);
        if (authHeader) {
            const match = authHeader.match(/^Bearer\s+(.+)$/i);
            if (match) {
                return match[1];
            }
        }

        // Try to get from cookie if configured
        if (this.config.authCookie) {
            const cookies = request.headers.get('cookie');
            if (cookies) {
                const cookieMatch = cookies.match(
                    new RegExp(`${this.config.authCookie}=([^;]+)`)
                );
                if (cookieMatch) {
                    return cookieMatch[1];
                }
            }
        }

        return null;
    }

    /**
     * Verify and decode a JWT token
     */
    private async verifyToken(token: string): Promise<AuthenticatedUser> {
        await this.initCaches();

        // Check token cache first
        const tokenCacheKey = new Request(`https://cache.local/token/${token}`);
        if (this.tokenCache) {
            const cached = await this.tokenCache.match(tokenCacheKey);
            if (cached) {
                return await cached.json();
            }
        }

        // Decode to get the kid
        const { header } = decodeJWT(token);

        // Fetch JWKS
        const jwks: JWKS = await fetchJWKS(
            this.config.jwksUrl,
            this.jwksCache,
            this.config.jwksCacheTtl
        );

        // Find the right key
        const jwk: JWK | null = findJWK(jwks, header.kid);
        if (!jwk) {
            throw new Error('Unable to find matching key');
        }

        // Verify the token
        const { payload } = await verifyJWT(token, jwk);

        // Extract user information
        const user: AuthenticatedUser = {
            userId: payload.sub || payload.user_id || payload.id || '',
            email: payload.email,
            data: payload.user_data || payload.data || {},
            claims: payload,
            token,
        };

        // Cache the verified token
        if (this.tokenCache) {
            const cacheResponse = new Response(JSON.stringify(user), {
                headers: {
                    'Content-Type': 'application/json',
                    'Cache-Control': `max-age=${this.config.tokenCacheTtl}`,
                },
            });
            await this.tokenCache.put(tokenCacheKey, cacheResponse);
        }

        return user;
    }

    /**
     * Authenticate a request
     */
    async authenticate(request: Request): Promise<AuthContext> {
        const token = this.extractToken(request);

        if (!token) {
            return {
                user: null,
                isAuthenticated: false,
            };
        }

        try {
            const user = await this.verifyToken(token);
            return {
                user,
                isAuthenticated: true,
            };
        } catch (error) {
            console.error('Authentication error:', error);
            return {
                user: null,
                isAuthenticated: false,
            };
        }
    }

    /**
     * Middleware to protect routes
     */
    requireAuth() {
        return async (
            request: Request,
            handler: (request: Request, auth: AuthContext) => Promise<Response>
        ): Promise<Response> => {
            const auth = await this.authenticate(request);

            if (!auth.isAuthenticated) {
                return new Response('Unauthorized', {
                    status: 401,
                    headers: {
                        'Content-Type': 'text/plain',
                        'WWW-Authenticate': 'Bearer',
                    },
                });
            }

            return handler(request, auth);
        };
    }

    /**
     * Middleware to optionally authenticate (doesn't reject unauthenticated requests)
     */
    withAuth() {
        return async (
            request: Request,
            handler: (request: Request, auth: AuthContext) => Promise<Response>
        ): Promise<Response> => {
            const auth = await this.authenticate(request);
            return handler(request, auth);
        };
    }
}

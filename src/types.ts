/**
 * Configuration options for the Rownd Auth SDK
 */
export interface RowndAuthConfig {
    /**
     * Your Rownd application key
     */
    appKey: string;

    /**
     * Your Rownd application secret
     */
    appSecret: string;

    /**
     * Optional: Custom JWKS URL (defaults to Rownd's JWKS endpoint)
     */
    jwksUrl?: string;

    /**
     * Optional: Cache TTL for JWKS keys in seconds (default: 3600)
     */
    jwksCacheTtl?: number;

    /**
     * Optional: Token cache TTL in seconds (default: 300)
     */
    tokenCacheTtl?: number;

    /**
     * Optional: Custom header name for the auth token (default: 'authorization')
     */
    authHeader?: string;

    /**
     * Optional: Custom cookie name for the auth token
     */
    authCookie?: string;
}

/**
 * Authenticated user information
 */
export interface AuthenticatedUser {
    /**
     * User ID
     */
    userId: string;

    /**
     * User email (if available)
     */
    email?: string;

    /**
     * User data from the JWT payload
     */
    data?: Record<string, any>;

    /**
     * Full decoded JWT payload
     */
    claims: Record<string, any>;

    /**
     * Raw JWT token
     */
    token: string;
}

/**
 * Authentication context passed to handlers
 */
export interface AuthContext {
    /**
     * Authenticated user (null if not authenticated)
     */
    user: AuthenticatedUser | null;

    /**
     * Whether the request is authenticated
     */
    isAuthenticated: boolean;
}

/**
 * JWKS Key structure
 */
export interface JWK {
    kty: string;
    use?: string;
    kid: string;
    alg?: string;
    n?: string;
    e?: string;
    x?: string;
    y?: string;
    crv?: string;
}

/**
 * JWKS response structure
 */
export interface JWKS {
    keys: JWK[];
}

/**
 * JWT Header
 */
export interface JWTHeader {
    alg: string;
    typ: string;
    kid?: string;
}

/**
 * JWT Payload
 */
export interface JWTPayload {
    iss?: string;
    sub?: string;
    aud?: string | string[];
    exp?: number;
    nbf?: number;
    iat?: number;
    jti?: string;
    [key: string]: any;
}

import type { JWK, JWKS, JWTHeader, JWTPayload } from './types';

/**
 * Base64URL decode
 */
function base64UrlDecode(str: string): Uint8Array {
  // Replace URL-safe characters
  str = str.replace(/-/g, '+').replace(/_/g, '/');

  // Add padding
  while (str.length % 4) {
    str += '=';
  }

  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Base64URL encode
 */
function base64UrlEncode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

/**
 * Decode JWT without verification
 */
export function decodeJWT(token: string): { header: JWTHeader; payload: JWTPayload } {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid JWT format');
  }

  const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));

  return { header, payload };
}

/**
 * Convert JWK to CryptoKey for verification
 */
async function jwkToCryptoKey(jwk: JWK): Promise<CryptoKey> {
  // Support RS256 (RSA with SHA-256)
  if (jwk.kty === 'RSA') {
    return await crypto.subtle.importKey(
      'jwk',
      jwk,
      {
        name: 'RSASSA-PKCS1-v1_5',
        hash: 'SHA-256',
      },
      false,
      ['verify']
    );
  }

  // Support ES256 (ECDSA with P-256 and SHA-256)
  if (jwk.kty === 'EC') {
    return await crypto.subtle.importKey(
      'jwk',
      jwk,
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      false,
      ['verify']
    );
  }

  throw new Error(`Unsupported key type: ${jwk.kty}`);
}

/**
 * Verify JWT signature using JWK
 */
export async function verifyJWT(
  token: string,
  jwk: JWK
): Promise<{ header: JWTHeader; payload: JWTPayload }> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid JWT format');
  }

  const { header, payload } = decodeJWT(token);

  // Verify the token hasn't expired
  if (payload.exp && payload.exp < Date.now() / 1000) {
    throw new Error('Token has expired');
  }

  // Verify not before time
  if (payload.nbf && payload.nbf > Date.now() / 1000) {
    throw new Error('Token not yet valid');
  }

  // Get the algorithm
  const algorithm = header.alg;

  // Prepare signature verification
  const signatureInput = `${parts[0]}.${parts[1]}`;
  const signatureBytes = base64UrlDecode(parts[2]);
  const dataBytes = new TextEncoder().encode(signatureInput);

  // Import the public key
  const cryptoKey = await jwkToCryptoKey(jwk);

  // Verify based on algorithm
  let isValid = false;

  if (algorithm === 'RS256') {
    isValid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      signatureBytes,
      dataBytes
    );
  } else if (algorithm === 'ES256') {
    isValid = await crypto.subtle.verify(
      {
        name: 'ECDSA',
        hash: 'SHA-256',
      },
      cryptoKey,
      signatureBytes,
      dataBytes
    );
  } else {
    throw new Error(`Unsupported algorithm: ${algorithm}`);
  }

  if (!isValid) {
    throw new Error('Invalid signature');
  }

  return { header, payload };
}

/**
 * Fetch JWKS from a URL with caching
 */
export async function fetchJWKS(
  url: string,
  cache?: Cache,
  cacheTtl: number = 3600
): Promise<JWKS> {
  const cacheKey = new Request(url);

  // Try to get from cache first
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      return await cached.json();
    }
  }

  // Fetch fresh JWKS
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch JWKS: ${response.statusText}`);
  }

  const jwks: JWKS = await response.json();

  // Cache the response
  if (cache) {
    const cacheResponse = new Response(JSON.stringify(jwks), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': `max-age=${cacheTtl}`,
      },
    });
    await cache.put(cacheKey, cacheResponse);
  }

  return jwks;
}

/**
 * Find the correct JWK by kid (key ID)
 */
export function findJWK(jwks: JWKS, kid?: string): JWK | null {
  if (!kid) {
    // If no kid specified, return the first key
    return jwks.keys[0] || null;
  }

  return jwks.keys.find((key) => key.kid === kid) || null;
}

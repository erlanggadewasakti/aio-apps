/**
 * Local JWT Authentication Utilities
 * Generates and verifies JWT tokens locally without backend
 */

// Simple Base64 encoding/decoding for browser
const base64Encode = (str: string): string => {
  return btoa(unescape(encodeURIComponent(str)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

const base64Decode = (str: string): string => {
  // Add padding if needed
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return decodeURIComponent(escape(atob(base64)));
};

// Simple HMAC-like signature (not cryptographically secure, but works for local auth)
const createSignature = (data: string, secret: string): string => {
  let hash = 0;
  const combined = data + secret;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36) + '-' + Date.now().toString(36);
};

export interface JWTPayload {
  sub: string;
  name: string;
  roles: string[];
  iat: number;
  exp: number;
}

/**
 * Generate a JWT token for local authentication
 */
export function generateLocalJWT(username: string): string {
  const secret = import.meta.env.VITE_JWT_SECRET || 'default-secret';

  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  const payload: JWTPayload = {
    sub: username,
    name: username,
    roles: ['admin'],
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60 // 24 hours
  };

  const encodedHeader = base64Encode(JSON.stringify(header));
  const encodedPayload = base64Encode(JSON.stringify(payload));
  const signature = createSignature(`${encodedHeader}.${encodedPayload}`, secret);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Verify local login credentials against .env values
 */
export function verifyLocalCredentials(username: string, password: string): boolean {
  const envUsername = import.meta.env.VITE_USERNAME;
  const envPassword = import.meta.env.VITE_PASSWORD;

  return username === envUsername && password === envPassword;
}

/**
 * Decode JWT payload without verification
 */
export function decodeJWTPayload(token: string): JWTPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = base64Decode(parts[1]);
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

/**
 * Check if token is expired
 */
export function isTokenExpired(token: string): boolean {
  const payload = decodeJWTPayload(token);
  if (!payload) return true;

  return payload.exp < Math.floor(Date.now() / 1000);
}

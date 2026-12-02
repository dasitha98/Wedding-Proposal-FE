/**
 * Client-side JWT payload decoding — used only to read the `exp` claim for a proactive
 * refresh-on-launch check (see authSlice.hydrate). Never trust this for authorization; the
 * backend is the only party that verifies the signature.
 */

const BASE64URL_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function base64UrlDecode(input: string): string {
  let buffer = 0;
  let bufferBits = 0;
  let output = '';

  for (const char of input) {
    const value = BASE64URL_CHARS.indexOf(char);
    if (value === -1) continue;
    buffer = (buffer << 6) | value;
    bufferBits += 6;
    if (bufferBits >= 8) {
      bufferBits -= 8;
      output += String.fromCharCode((buffer >> bufferBits) & 0xff);
    }
  }
  return output;
}

export interface JwtPayload {
  exp?: number;
  [key: string]: unknown;
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  const [, encodedPayload] = token.split('.');
  if (!encodedPayload) return null;

  try {
    return JSON.parse(base64UrlDecode(encodedPayload)) as JwtPayload;
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return true;
  return payload.exp * 1000 <= Date.now();
}

import { cookies } from 'next/headers';

export const SESSION_COOKIE_NAME = 'museum_curator_session';

/**
 * Creates a simple session token from environment credentials.
 */
export function createSessionValue(email) {
  const secret = process.env.SESSION_SECRET || 'aurelia-museum-session-key';
  return Buffer.from(`${email}:${secret}`).toString('base64');
}

/**
 * Checks if the incoming request has a valid curator session cookie.
 */
export async function getCuratorSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const expectedEmail = process.env.CURATOR_EMAIL || 'curator@museum.edu';
  const expectedToken = createSessionValue(expectedEmail);

  if (token === expectedToken) {
    return { email: expectedEmail, role: 'curator' };
  }
  return null;
}

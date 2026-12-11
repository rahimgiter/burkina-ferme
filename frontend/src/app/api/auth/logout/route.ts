import { NextResponse } from 'next/server';

const COOKIE_NAMES = ['token', 'refreshToken', 'role'];
const COOKIE_PATHS = ['/', '/api', '/dashboard', '/admin', '/login'];

function clearAllCookies(res: NextResponse) {
  for (const name of COOKIE_NAMES) {
    for (const path of COOKIE_PATHS) {
      res.cookies.set(name, '', {
        maxAge: 0,
        path,
        expires: new Date(0),
        sameSite: 'lax',
        httpOnly: name !== 'role',
      });
    }
  }
}

// Reconstruit l'origine publique (derrière Docker / proxy CloudPanel)
function publicOrigin(req: Request): string {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') || 'http';
  if (host) return `${proto}://${host}`;
  return 'http://localhost:3006';
}

// GET : suppression + redirection (le navigateur traite les 2)
export async function GET(req: Request) {
  const res = NextResponse.redirect(
    new URL('/login?logout=1', publicOrigin(req)),
  );
  clearAllCookies(res);
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res;
}

// POST : suppression seule (pour les appels API)
export async function POST() {
  const res = NextResponse.json({ success: true });
  clearAllCookies(res);
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res;
}

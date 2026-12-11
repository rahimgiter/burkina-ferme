import { NextResponse } from 'next/server';

// Cookie Secure uniquement si la requête arrive en HTTPS (via proxy CloudPanel/Nginx)
// ou si on force via COOKIE_SECURE=true. Sinon (HTTP direct), on laisse passer
// le navigateur accepter le cookie, sinon login impossible en HTTP.
function isHttps(req: Request): boolean {
  const proto = req.headers.get('x-forwarded-proto');
  if (proto === 'https') return true;
  if (process.env.COOKIE_SECURE === 'true') return true;
  return false;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const secure = isHttps(req);

    const response = await fetch(
      (process.env.BACKEND_URL || 'http://localhost:3001/api') + '/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || 'Identifiants incorrects' },
        { status: response.status },
      );
    }

    const res = NextResponse.json({ success: true, role: data.role });

    // Ecraser les anciens avant de poser les nouveaux
    res.cookies.set('token', '', { maxAge: 0, path: '/' });
    res.cookies.set('role', '', { maxAge: 0, path: '/' });

    res.cookies.set('token', data.accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 15 * 60,
      path: '/',
    });

    res.cookies.set('refreshToken', data.refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });

    res.cookies.set('role', data.role, {
      httpOnly: false,
      secure,
      sameSite: 'lax',
      maxAge: 15 * 60,
      path: '/',
    });

    res.headers.set('Cache-Control', 'no-store');

    return res;
  } catch {
    return NextResponse.json(
      { message: 'Erreur de connexion au serveur' },
      { status: 500 },
    );
  }
}

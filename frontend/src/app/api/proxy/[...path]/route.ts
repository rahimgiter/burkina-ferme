import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    return NextResponse.json({ message: 'Non authentifie' }, { status: 401 });
  }

  const targetUrl = `${API_URL}/${path.join('/')}${req.nextUrl.search}`;
  const contentType = req.headers.get('content-type') || '';

  try {
    // ---- CAS 1 : Upload de fichier (multipart/form-data) ----
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();

      const response = await fetch(targetUrl, {
        method: req.method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData as unknown as BodyInit,
      });

      // Reponse JSON
      const respContentType = response.headers.get('content-type') || '';
      if (respContentType.includes('application/json')) {
        const data = await response.json().catch(() => ({}));
        return NextResponse.json(data, { status: response.status });
      }

      // Reponse binaire (image, pdf, ...)
      const buffer = await response.arrayBuffer();
      return new NextResponse(buffer, {
        status: response.status,
        headers: { 'Content-Type': respContentType || 'application/octet-stream' },
      });
    }

    // ---- CAS 2 : JSON classique ----
    let body: string | undefined;
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'DELETE') {
      body = await req.text();
    }

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body,
    });

    // Reponse binaire (PDF, etc.)
    const respContentType = response.headers.get('content-type') || '';
    if (
      respContentType.includes('application/pdf') ||
      respContentType.includes('application/octet-stream') ||
      respContentType.includes('image/')
    ) {
      const buffer = await response.arrayBuffer();
      return new NextResponse(buffer, {
        status: response.status,
        headers: {
          'Content-Type': respContentType,
          'Content-Disposition': response.headers.get('content-disposition') || 'inline',
        },
      });
    }

    // Reponse JSON (cas normal)
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (err) {
    console.error('[Proxy error]', err);
    return NextResponse.json(
      { message: 'Erreur de communication avec le serveur' },
      { status: 500 },
    );
  }
}

export {
  proxyRequest as GET,
  proxyRequest as POST,
  proxyRequest as PATCH,
  proxyRequest as PUT,
  proxyRequest as DELETE,
};
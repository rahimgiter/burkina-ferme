import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ format: string }> },
) {
  const { format } = await context.params;
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    return NextResponse.json({ message: 'Non authentifie' }, { status: 401 });
  }

  if (format !== 'pdf' && format !== 'excel') {
    return NextResponse.json({ message: 'Format invalide' }, { status: 400 });
  }

  const search = req.nextUrl.search;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/rapports/export/${format}${search}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      return NextResponse.json({ message: 'Erreur de generation' }, { status: res.status });
    }

    const buffer = await res.arrayBuffer();
    const contentType = format === 'pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const filename = `rapport-${new Date().toISOString().slice(0, 10)}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch {
    return NextResponse.json({ message: 'Erreur de communication' }, { status: 500 });
  }
}
import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ImportExportTabs from '@/components/import-export/ImportExportTabs';

async function getData() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return { templates: [], exploitationId: undefined };

  const headers = { Authorization: `Bearer ${token}` };
  const base = process.env.BACKEND_URL || 'http://localhost:3001/api';

  try {
    const [templatesRes, expRes] = await Promise.all([
      fetch(`${base}/import-export/templates`, { headers, cache: 'no-store' }),
      fetch(`${base}/exploitations`, { headers, cache: 'no-store' }),
    ]);
    const exps = expRes.ok ? await expRes.json() : [];
    return {
      templates: templatesRes.ok ? await templatesRes.json() : [],
      exploitationId: exps.length > 0 ? exps[0].id : undefined,
    };
  } catch {
    return { templates: [], exploitationId: undefined };
  }
}

export default async function ImportExportPage() {
  const { templates, exploitationId } = await getData();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 mb-3 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Retour au tableau de bord
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Import / Export</h1>
          <p className="text-stone-500 mt-1">
            Reprenez vos donnees existantes et exportez vos donnees
          </p>
        </div>
      </div>

      <ImportExportTabs templates={templates} exploitationId={exploitationId} />
    </div>
  );
}
'use client';

import { useState } from 'react';
import { Upload, Download, FileSpreadsheet, FileDown } from 'lucide-react';
import ImportWizard from './ImportWizard';
import ExportPanel from './ExportPanel';

interface Template {
  type: string;
  label: string;
  description: string;
  columns: { key: string; label: string; required: boolean; hint?: string; example: string }[];
}

export default function ImportExportTabs({
  templates, exploitationId,
}: {
  templates: Template[];
  exploitationId?: string;
}) {
  const [tab, setTab] = useState<'import' | 'export'>('import');

  return (
    <div>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden mb-4">
        <div className="flex">
          <button
            onClick={() => setTab('import')}
            className={`flex-1 px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              tab === 'import'
                ? 'text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/40'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <Upload size={16} />
            Importer des donnees
          </button>
          <button
            onClick={() => setTab('export')}
            className={`flex-1 px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              tab === 'export'
                ? 'text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/40'
                : 'text-stone-500 hover:text-stone-700'
            }`}
          >
            <Download size={16} />
            Exporter mes donnees
          </button>
        </div>
      </div>

      {tab === 'import' && (
        <ImportWizard templates={templates} exploitationId={exploitationId} />
      )}
      {tab === 'export' && <ExportPanel />}
    </div>
  );
}
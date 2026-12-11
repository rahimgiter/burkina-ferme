'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Download, Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, ArrowRight, ArrowLeft, Loader2,
} from 'lucide-react';

interface Template {
  type: string;
  label: string;
  description: string;
  columns: { key: string; label: string; required: boolean; hint?: string; example: string }[];
}

interface ParsedRow {
  row: number;
  data: Record<string, string>;
  errors: string[];
}

export default function ImportWizard({
  templates, exploitationId,
}: {
  templates: Template[];
  exploitationId?: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<{ valid: ParsedRow[]; errors: ParsedRow[]; summary: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imported, setImported] = useState<number | null>(null);

  const handleSelectTemplate = (t: Template) => {
    setSelectedTemplate(t);
    setStep(2);
  };

  const handleFileChange = (f: File | null) => {
    setFile(f);
    setValidation(null);
    setError('');
  };

  const handleValidate = async () => {
    if (!file || !selectedTemplate || !exploitationId) return;
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', selectedTemplate.type);
      formData.append('exploitationId', exploitationId);

      const res = await fetch('/api/proxy/import-export/validate', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur de validation');
      }
      const data = await res.json();
      setValidation(data);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!file || !selectedTemplate || !exploitationId) return;
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', selectedTemplate.type);
      formData.append('exploitationId', exploitationId);

      const res = await fetch('/api/proxy/import-export/execute', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur d\'import');
      }
      const data = await res.json();
      setImported(data.imported);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setSelectedTemplate(null);
    setFile(null);
    setValidation(null);
    setImported(null);
    setError('');
  };

  if (imported !== null) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={32} className="text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-stone-900 mb-1">Import reussi !</h2>
        <p className="text-stone-500 mb-6">{imported} enregistrement(s) importe(s) avec succes.</p>
        <button onClick={reset}
          className="px-6 py-2.5 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 transition-colors">
          Importer un autre fichier
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Stepper */}
      <div className="flex items-center justify-center gap-3 mb-6">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-3">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all ${
              step >= s ? 'bg-emerald-700 text-white' : 'bg-stone-200 text-stone-500'
            }`}>
              {s}
            </div>
            {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-emerald-700' : 'bg-stone-200'}`} />}
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Etape 1 : Choix du type */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-bold text-stone-900 mb-1">Que voulez-vous importer ?</h2>
          <p className="text-sm text-stone-500 mb-4">Choisissez un type de donnees a importer.</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {templates.map((t) => (
              <button
                key={t.type}
                onClick={() => handleSelectTemplate(t)}
                className="text-left p-4 rounded-xl border border-stone-200 hover:border-emerald-400 hover:bg-emerald-50/40 hover:shadow-md transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <FileSpreadsheet size={20} className="text-emerald-700" />
                  </div>
                  <div>
                    <p className="font-bold text-stone-900">{t.label}</p>
                    <p className="text-xs text-stone-500 mt-0.5">{t.description}</p>
                  </div>
                  <ArrowRight size={16} className="text-stone-400 ml-auto group-hover:text-emerald-600 group-hover:translate-x-1 transition-all mt-2 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Etape 2 : Upload fichier */}
      {step === 2 && selectedTemplate && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
          <button onClick={() => setStep(1)} className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700 mb-4">
            <ArrowLeft size={14} /> Retour
          </button>

          <h2 className="text-lg font-bold text-stone-900 mb-1">Importer des {selectedTemplate.label.toLowerCase()}</h2>
          <p className="text-sm text-stone-500 mb-4">{selectedTemplate.description}</p>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-6">
            <div className="flex items-start gap-3">
              <Download size={20} className="text-blue-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-900 mb-1">Etape 1 : Telechargez le modele</p>
                <p className="text-xs text-blue-700 mb-3">
                  Utilisez le modele Excel pour preparer vos donnees au bon format.
                </p>
                <a
                  href={`http://localhost:3001/api/import-export/templates/${selectedTemplate.type}/download`}
                  download={`modele-${selectedTemplate.type}.xlsx`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                >
                  <Download size={14} />
                  Telecharger le modele
                </a>
              </div>
            </div>
          </div>

          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl mb-6">
            <div className="flex items-start gap-3 mb-3">
              <Upload size={20} className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-emerald-900">Etape 2 : Deposez votre fichier</p>
                <p className="text-xs text-emerald-700">
                  Formats acceptes : .xlsx, .xls, .csv (max 5 000 lignes)
                </p>
              </div>
            </div>

            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              className="block w-full text-sm text-stone-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-700 file:text-white hover:file:bg-emerald-800 file:cursor-pointer"
            />

            {file && (
              <p className="mt-2 text-xs text-emerald-700 flex items-center gap-1">
                <CheckCircle2 size={12} /> Fichier selectionne : {file.name} ({(file.size / 1024).toFixed(1)} Ko)
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)}
              className="px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50">
              Annuler
            </button>
            <button onClick={handleValidate} disabled={!file || loading}
              className="flex-1 px-4 py-3 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Verification...</> : <>Verifier le fichier <ArrowRight size={18} /></>}
            </button>
          </div>
        </div>
      )}

      {/* Etape 3 : Validation */}
      {step === 3 && validation && selectedTemplate && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-1">Verification du fichier</h2>
          <p className="text-sm text-stone-500 mb-4">{validation.summary}</p>

          {validation.errors.length === 0 ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl mb-4">
              <p className="text-sm font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 size={18} />
                Toutes les lignes sont valides
              </p>
              <p className="text-xs text-emerald-700 mt-1">
                {validation.valid.length} enregistrement(s) pret(s) a etre importe(s).
              </p>
            </div>
          ) : (
            <div className="mb-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg mb-3">
                <p className="text-sm font-semibold text-amber-900 flex items-center gap-2">
                  <AlertTriangle size={18} />
                  {validation.errors.length} ligne(s) en erreur (ne seront pas importees)
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  {validation.valid.length} ligne(s) valide(s) seront importees.
                </p>
              </div>
              <div className="max-h-64 overflow-y-auto border border-stone-200 rounded-lg">
                {validation.errors.slice(0, 20).map((e, i) => (
                  <div key={i} className="p-3 border-b border-stone-100 last:border-0 text-sm">
                    <p className="font-medium text-stone-900">Ligne {e.row}</p>
                    <ul className="text-xs text-rose-700 mt-1 list-disc list-inside">
                      {e.errors.map((err, j) => <li key={j}>{err}</li>)}
                    </ul>
                  </div>
                ))}
                {validation.errors.length > 20 && (
                  <p className="p-3 text-xs text-stone-500 text-center">
                    ... et {validation.errors.length - 20} autre(s) erreur(s)
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => { setStep(2); setValidation(null); }}
              className="px-4 py-2.5 rounded-lg border border-stone-300 text-stone-700 font-medium hover:bg-stone-50">
              Changer de fichier
            </button>
            <button onClick={handleConfirm} disabled={validation.valid.length === 0 || loading}
              className="flex-1 px-4 py-3 rounded-lg bg-emerald-700 text-white font-bold hover:bg-emerald-800 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Import...</> : <><Upload size={18} /> Confirmer l&apos;import ({validation.valid.length})</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
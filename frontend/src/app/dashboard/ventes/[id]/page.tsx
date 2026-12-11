import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Receipt, User, Calendar, FileText } from 'lucide-react';
import { getSaleStatusMeta, formatXOF, formatDate, getPaymentMethodLabel } from '@/lib/ventes-types';
import PaymentPanel from '@/components/ventes/PaymentPanel';
import DownloadPdfButton from '@/components/ventes/DownloadPdfButton';

interface SaleDetail {
  id: string;
  number: string;
  date: string;
  dueDate: string | null;
  subtotal: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  paidAmount: number;
  status: string;
  notes: string | null;
  client: { id: string; name: string; phone: string | null; email: string | null } | null;
  lines: { id: string; description: string; quantity: number; unitPrice: number; lineTotal: number }[];
  payments: { id: string; amount: number; method: string; reference: string | null; date: string; notes: string | null }[];
}

async function getSale(id: string): Promise<SaleDetail | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/ventes/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function SaleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sale = await getSale(id);
  if (!sale) redirect('/dashboard/ventes');

  const statusMeta = getSaleStatusMeta(sale.status);
  const remaining = sale.total - sale.paidAmount;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        href="/dashboard/ventes"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour aux ventes
      </Link>

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 p-6 sm:p-8 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
        </div>
        <div className="relative">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                <Receipt size={28} className="text-emerald-200" />
              </div>
              <div>
                <p className="text-xs font-mono text-emerald-200 mb-1">FACTURE</p>
                <h1 className="text-2xl sm:text-3xl font-bold font-mono">{sale.number}</h1>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border bg-white/90 ${statusMeta.color}`}>
                    <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
                    {statusMeta.label}
                  </span>
                  <DownloadPdfButton saleId={sale.id} variant="primary" />
                  
                  <span className="text-emerald-100/80 text-sm">{formatDate(sale.date)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">Total</p>
              <p className="text-xl font-bold text-white">{formatXOF(sale.total)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">Paye</p>
              <p className="text-xl font-bold text-emerald-200">{formatXOF(sale.paidAmount)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">Reste</p>
              <p className={`text-xl font-bold ${remaining > 0 ? 'text-rose-200' : 'text-emerald-200'}`}>
                {formatXOF(remaining)}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">Echeance</p>
              <p className="text-sm font-semibold text-white">
                {sale.dueDate ? formatDate(sale.dueDate) : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Detail client + lignes */}
        <div className="lg:col-span-2 space-y-4">
          {sale.client && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
              <h2 className="text-sm font-bold text-stone-900 mb-3 flex items-center gap-2">
                <User size={16} /> Client
              </h2>
              <p className="font-semibold text-stone-900">{sale.client.name}</p>
              {sale.client.phone && <p className="text-sm text-stone-500">{sale.client.phone}</p>}
              {sale.client.email && <p className="text-sm text-stone-500">{sale.client.email}</p>}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-stone-100">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <FileText size={16} /> Lignes de facture ({sale.lines.length})
              </h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-600">
                <tr>
                  <th className="text-left px-4 py-2 font-medium">Description</th>
                  <th className="text-right px-4 py-2 font-medium">Qte</th>
                  <th className="text-right px-4 py-2 font-medium">PU</th>
                  <th className="text-right px-4 py-2 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sale.lines.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2 text-stone-900">{l.description}</td>
                    <td className="px-4 py-2 text-right text-stone-700">{l.quantity}</td>
                    <td className="px-4 py-2 text-right text-stone-700">{formatXOF(l.unitPrice)}</td>
                    <td className="px-4 py-2 text-right font-semibold text-stone-900">
                      {formatXOF(l.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-4 bg-stone-50 space-y-1 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Sous-total</span>
                <span>{formatXOF(sale.subtotal)}</span>
              </div>
              {sale.discount > 0 && (
                <div className="flex justify-between text-stone-600">
                  <span>Remise</span>
                  <span>-{formatXOF(sale.discount)}</span>
                </div>
              )}
              {sale.taxRate > 0 && (
                <div className="flex justify-between text-stone-600">
                  <span>TVA ({sale.taxRate}%)</span>
                  <span>{formatXOF(sale.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-stone-900 pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>{formatXOF(sale.total)}</span>
              </div>
            </div>
          </div>

          {sale.notes && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
              <h2 className="text-sm font-bold text-stone-900 mb-2">Notes</h2>
              <p className="text-sm text-stone-600 whitespace-pre-line">{sale.notes}</p>
            </div>
          )}
        </div>

        {/* Paiements */}
        <div className="space-y-4">
          <PaymentPanel sale={sale} />

          {sale.payments.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-stone-100">
                <h2 className="text-sm font-bold text-stone-900">
                  Historique ({sale.payments.length})
                </h2>
              </div>
              <div className="divide-y divide-stone-100">
                {sale.payments.map((p) => (
                  <div key={p.id} className="px-4 py-3">
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-sm font-bold text-emerald-700">{formatXOF(p.amount)}</p>
                      <p className="text-xs text-stone-500">{formatDate(p.date)}</p>
                    </div>
                    <p className="text-xs text-stone-600">
                      {getPaymentMethodLabel(p.method)}
                      {p.reference && ` · ${p.reference}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
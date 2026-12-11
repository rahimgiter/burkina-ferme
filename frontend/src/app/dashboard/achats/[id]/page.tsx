import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Receipt, Truck, Package, Calendar } from 'lucide-react';
import { getPurchaseStatusMeta, formatXOF, formatDate } from '@/lib/achats-types';
import ReceivePurchasePanel from '@/components/achats/ReceivePurchasePanel';

interface PurchaseDetail {
  id: string;
  number: string;
  date: string;
  expectedDate: string | null;
  subtotal: number;
  discount: number;
  total: number;
  status: string;
  notes: string | null;
  receivedAt: string | null;
  supplier: { id: string; name: string; phone: string | null } | null;
  lines: {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    receivedQty: number;
    item: { id: string; name: string; unit: string } | null;
  }[];
  receptions: { id: string; date: string; notes: string | null }[];
}

async function getPurchase(id: string): Promise<PurchaseDetail | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;
  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/achats/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function PurchaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getPurchase(id);
  if (!order) redirect('/dashboard/achats');

  const statusMeta = getPurchaseStatusMeta(order.status);
  const canReceive = order.status === 'sent' || order.status === 'partial';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link href="/dashboard/achats"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group">
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour aux achats
      </Link>

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-900 p-6 sm:p-8 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
        </div>
        <div className="relative">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
              <Receipt size={28} className="text-blue-200" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-mono text-blue-200 mb-1">COMMANDE</p>
              <h1 className="text-2xl sm:text-3xl font-bold font-mono">{order.number}</h1>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border bg-white/90 ${statusMeta.color}`}>
                  <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
                  {statusMeta.label}
                </span>
                <span className="text-blue-100/80 text-sm">{formatDate(order.date)}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-blue-200 text-xs mb-1">Total</p>
              <p className="text-lg font-bold text-white">{formatXOF(order.total)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-blue-200 text-xs mb-1">Fournisseur</p>
              <p className="text-sm font-semibold text-white truncate">{order.supplier?.name || '—'}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-blue-200 text-xs mb-1">Livraison prevue</p>
              <p className="text-sm font-semibold text-white">
                {order.expectedDate ? formatDate(order.expectedDate) : '—'}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-blue-200 text-xs mb-1">Receptions</p>
              <p className="text-sm font-semibold text-white">{order.receptions.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-stone-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Package size={16} />
                Lignes ({order.lines.length})
              </h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-600">
                <tr>
                  <th className="text-left px-4 py-2 font-medium">Article</th>
                  <th className="text-right px-4 py-2 font-medium">Commandé</th>
                  <th className="text-right px-4 py-2 font-medium">Reçu</th>
                  <th className="text-right px-4 py-2 font-medium">PU</th>
                  <th className="text-right px-4 py-2 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {order.lines.map((l) => {
                  const remaining = l.quantity - l.receivedQty;
                  return (
                    <tr key={l.id}>
                      <td className="px-4 py-2">
                        <p className="font-medium text-stone-900">{l.description}</p>
                        {l.item && <p className="text-xs text-stone-400">{l.item.unit}</p>}
                      </td>
                      <td className="px-4 py-2 text-right text-stone-700">{l.quantity}</td>
                      <td className="px-4 py-2 text-right">
                        <span className={remaining > 0 ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                          {l.receivedQty}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right text-stone-700">{formatXOF(l.unitPrice)}</td>
                      <td className="px-4 py-2 text-right font-semibold text-stone-900">{formatXOF(l.lineTotal)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="p-4 bg-stone-50 space-y-1 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Sous-total</span>
                <span>{formatXOF(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-stone-600">
                  <span>Remise</span>
                  <span>-{formatXOF(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-stone-900 pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>{formatXOF(order.total)}</span>
              </div>
            </div>
          </div>

          {order.receptions.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-stone-100">
                <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Truck size={16} />
                  Receptions ({order.receptions.length})
                </h2>
              </div>
              <div className="divide-y divide-stone-100">
                {order.receptions.map((r) => (
                  <div key={r.id} className="px-4 py-3">
                    <p className="text-sm font-semibold text-stone-900">{formatDate(r.date)}</p>
                    {r.notes && <p className="text-xs text-stone-500 mt-0.5">{r.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {order.notes && (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
              <h2 className="text-sm font-bold text-stone-900 mb-2">Notes</h2>
              <p className="text-sm text-stone-600 whitespace-pre-line">{order.notes}</p>
            </div>
          )}
        </div>

        <div>
          {canReceive ? (
            <ReceivePurchasePanel order={order} />
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 text-center">
              <Truck size={32} className="text-stone-400 mx-auto mb-2" />
              <p className="text-sm text-stone-500">
                {order.status === 'draft'
                  ? 'Cette commande est en brouillon. Envoyez-la au fournisseur pour pouvoir la receptionner.'
                  : order.status === 'received'
                  ? 'Commande entierement recue.'
                  : 'Commande annulee.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
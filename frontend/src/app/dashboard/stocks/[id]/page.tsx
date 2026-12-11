import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowDownRight,
  ArrowUpRight,
  Package,
  AlertTriangle,
  Wallet,
} from 'lucide-react';
import { getCategoryMeta, getUnitLabel, formatXOF } from '@/lib/stock-types';
import ItemMovementButton from '@/components/stocks/ItemMovementButton';

interface Movement {
  id: string;
  type: string;
  quantity: number;
  unitCost: number | null;
  date: string;
  reason: string | null;
  site: { name: string } | null;
}

interface ItemDetail {
  id: string;
  reference: string;
  name: string;
  category: string;
  unit: string;
  minStock: number;
  referencePrice: number | null;
  description: string | null;
  stock: number;
  cmup: number;
  stockValue: number;
  isLow: boolean;
  movements: Movement[];
}

async function getItem(id: string): Promise<ItemDetail | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_URL || 'http://localhost:3001/api'}/stocks/items/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) redirect('/dashboard/stocks');

  const catMeta = getCategoryMeta(item.category);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        href="/dashboard/stocks"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Retour aux stocks
      </Link>

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 p-6 sm:p-8 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
        </div>
        <div className="relative">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                <Package size={28} className="text-emerald-200" />
              </div>
              <div>
                <p className="text-xs font-mono text-emerald-200 mb-1">{item.reference}</p>
                <h1 className="text-2xl sm:text-3xl font-bold">{item.name}</h1>
                <p className="text-emerald-100/80 text-sm mt-2">
                  {catMeta.label}
                  {item.description && ` · ${item.description}`}
                </p>
              </div>
            </div>
            <ItemMovementButton item={item} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">Stock actuel</p>
              <p className={`text-2xl font-bold ${item.isLow ? 'text-rose-300' : 'text-white'}`}>
                {item.stock}
                <span className="text-sm font-normal text-emerald-100/80 ml-1">{getUnitLabel(item.unit)}</span>
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">Seuil minimum</p>
              <p className="text-xl font-bold text-white">{item.minStock}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">CMUP</p>
              <p className="text-base sm:text-lg font-bold text-white">{formatXOF(item.cmup)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-3">
              <p className="text-emerald-200 text-xs mb-1">Valeur stock</p>
              <p className="text-base sm:text-lg font-bold text-white">{formatXOF(item.stockValue)}</p>
            </div>
          </div>

          {item.isLow && (
            <div className="mt-4 p-3 bg-rose-500/20 border border-rose-300/40 rounded-lg flex items-center gap-2 text-sm">
              <AlertTriangle size={16} className="text-rose-200" />
              <span className="text-rose-100">Stock sous le seuil — pensez à réapprovisionner</span>
            </div>
          )}
        </div>
      </div>

      {/* Historique */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-stone-900">Historique des mouvements</h2>
            <p className="text-sm text-stone-500">{item.movements.length} mouvement(s)</p>
          </div>
        </div>

        {item.movements.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wallet size={28} className="text-stone-400" />
            </div>
            <h3 className="text-lg font-semibold text-stone-900 mb-1">Aucun mouvement</h3>
            <p className="text-sm text-stone-500">
              Enregistrez une entrée de stock pour démarrer.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {item.movements.map((m) => {
              const isEntry = m.type === 'entry';
              const Icon = isEntry ? ArrowDownRight : ArrowUpRight;
              const color = isEntry ? 'text-emerald-700 bg-emerald-100' : 'text-rose-700 bg-rose-100';
              const sign = isEntry ? '+' : '-';
              return (
                <div key={m.id} className="flex items-center gap-4 p-4 hover:bg-stone-50 transition-colors">
                  <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center shrink-0`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-900">
                      {isEntry ? 'Entrée' : 'Sortie'}
                      {m.reason && <span className="font-normal text-stone-600"> · {m.reason}</span>}
                    </p>
                    <p className="text-xs text-stone-500">
                      {new Date(m.date).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                      {m.site && ` · ${m.site.name}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${isEntry ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {sign}{m.quantity} {getUnitLabel(item.unit)}
                    </p>
                    {m.unitCost !== null && (
                      <p className="text-[10px] text-stone-500">{formatXOF(m.unitCost)}/unité</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
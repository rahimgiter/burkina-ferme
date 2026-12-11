'use client';

import { useState } from 'react';
import {
  LayoutDashboard, ShoppingCart, Egg, Wallet, Bird, Package,
  Download, FileText, FileSpreadsheet, Loader2, TrendingUp, TrendingDown,
} from 'lucide-react';
import {
  PERIOD_PRESETS, getDateRange, formatXOF, formatNumber, getVariationColor,
  PeriodPreset,
} from '@/lib/rapports-types';
import OverviewTab from './OverviewTab';
import VentesTab from './VentesTab';
import ProductionTab from './ProductionTab';
import FinancesTab from './FinancesTab';
import ElevageTab from './ElevageTab';
import StocksTab from './StocksTab';

interface InitialData {
  overview: any;
  ventes: any;
  production: any;
  finances: any;
  elevage: any;
  stocks: any;
  initialPeriod: { from: string; to: string };
}

type TabId = 'overview' | 'ventes' | 'production' | 'finances' | 'elevage' | 'stocks';

export default function RapportsShell({ initialData }: { initialData: InitialData }) {
  const [period, setPeriod] = useState<PeriodPreset>('30d');
  const [customFrom, setCustomFrom] = useState(initialData.initialPeriod.from);
  const [customTo, setCustomTo] = useState(initialData.initialPeriod.to);
  const [tab, setTab] = useState<TabId>('overview');
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState<'pdf' | 'excel' | null>(null);

  const dateRange = getDateRange(period, customFrom, customTo);

  const reload = async (newPeriod?: PeriodPreset) => {
    const p = newPeriod || period;
    const range = getDateRange(p, customFrom, customTo);
    setLoading(true);
    try {
      const params = `?from=${range.from}&to=${range.to}`;
      const [overview, ventes, production, finances, elevage, stocks] = await Promise.all([
        fetch(`/api/proxy/rapports/overview${params}`).then((r) => r.json()),
        fetch(`/api/proxy/rapports/ventes${params}`).then((r) => r.json()),
        fetch(`/api/proxy/rapports/production${params}`).then((r) => r.json()),
        fetch(`/api/proxy/rapports/finances${params}`).then((r) => r.json()),
        fetch(`/api/proxy/rapports/elevage${params}`).then((r) => r.json()),
        fetch(`/api/proxy/rapports/stocks${params}`).then((r) => r.json()),
      ]);
      setData({ overview, ventes, production, finances, elevage, stocks, initialPeriod: range });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (p: PeriodPreset) => {
    setPeriod(p);
    if (p !== 'custom') {
      reload(p);
    }
  };

  const handleCustomApply = () => {
    reload('custom');
  };

  const handleExport = async (format: 'pdf' | 'excel') => {
    setExporting(format);
    try {
      const params = `?from=${dateRange.from}&to=${dateRange.to}`;
      const res = await fetch(`/api/rapports/export/${format}${params}`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rapport-${new Date().toISOString().slice(0, 10)}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert('Erreur lors de l\'export');
    } finally {
      setExporting(null);
    }
  };

  const tabs: { id: TabId; label: string; icon: any }[] = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: LayoutDashboard },
    { id: 'ventes', label: 'Ventes', icon: ShoppingCart },
    { id: 'production', label: 'Production', icon: Egg },
    { id: 'finances', label: 'Finances', icon: Wallet },
    { id: 'elevage', label: 'Elevage', icon: Bird },
    { id: 'stocks', label: 'Stocks', icon: Package },
  ];

  return (
    <div className="space-y-4">
      {/* Barre de filtres */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {PERIOD_PRESETS.map((p) => (
              <button
                key={p.value}
                onClick={() => handlePeriodChange(p.value)}
                disabled={loading}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  period === p.value
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                } disabled:opacity-50`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleExport('pdf')}
              disabled={!!exporting || loading}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 text-sm font-medium text-stone-700 transition-colors disabled:opacity-50"
            >
              {exporting === 'pdf' ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
              <span className="hidden sm:inline">PDF</span>
            </button>
            <button
              onClick={() => handleExport('excel')}
              disabled={!!exporting || loading}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 text-sm font-medium text-stone-700 transition-colors disabled:opacity-50"
            >
              {exporting === 'excel' ? <Loader2 size={14} className="animate-spin" /> : <FileSpreadsheet size={14} />}
              <span className="hidden sm:inline">Excel</span>
            </button>
          </div>
        </div>

        {period === 'custom' && (
          <div className="flex flex-wrap gap-2 items-center pt-2 border-t border-stone-100">
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="px-3 py-2 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <span className="text-stone-400 text-sm">au</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="px-3 py-2 rounded-lg border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <button
              onClick={handleCustomApply}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin inline mr-1" /> : null}
              Appliquer
            </button>
          </div>
        )}
      </div>

      {/* Onglets */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 min-w-[120px] px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                  tab === t.id
                    ? 'text-emerald-700 border-b-2 border-emerald-500 bg-emerald-50/40'
                    : 'text-stone-500 hover:text-stone-700'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
          <Loader2 size={32} className="animate-spin text-emerald-600 mx-auto mb-3" />
          <p className="text-stone-500">Chargement...</p>
        </div>
      ) : (
        <>
          {tab === 'overview' && data.overview && (
            <OverviewTab data={data.overview} period={dateRange} />
          )}
          {tab === 'ventes' && data.ventes && <VentesTab data={data.ventes} />}
          {tab === 'production' && data.production && <ProductionTab data={data.production} />}
          {tab === 'finances' && data.finances && <FinancesTab data={data.finances} />}
          {tab === 'elevage' && data.elevage && <ElevageTab data={data.elevage} />}
          {tab === 'stocks' && data.stocks && <StocksTab data={data.stocks} />}
        </>
      )}
    </div>
  );
}
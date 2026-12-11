import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({
  label,
  value,
  unit,
  trend,
  icon: Icon,
  color,
  delay,
}: {
  label: string;
  value: string;
  unit?: string;
  trend: { value: number; label: string };
  icon: LucideIcon;
  color: 'emerald' | 'amber' | 'blue' | 'rose';
  delay?: number;
}) {
  const colorMap = {
    emerald: { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: 'text-emerald-600' },
    amber: { bg: 'bg-amber-100', text: 'text-amber-700', icon: 'text-amber-600' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-700', icon: 'text-blue-600' },
    rose: { bg: 'bg-rose-100', text: 'text-rose-700', icon: 'text-rose-600' },
  };
  const c = colorMap[color];
  const TrendIcon = trend.value >= 0 ? TrendingUp : TrendingDown;
  const trendColor = trend.value >= 0 ? 'text-emerald-600' : 'text-red-600';
  const trendBg = trend.value >= 0 ? 'bg-emerald-50' : 'bg-red-50';

  return (
    <div
      className="bg-white rounded-2xl p-5 border border-stone-200 shadow-sm card-hover animate-fade-in-up relative overflow-hidden group"
      style={{ animationDelay: `${delay || 0}ms` }}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-50 to-transparent rounded-full -mr-8 -mt-8 opacity-60 group-hover:scale-150 transition-transform duration-700" />
      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}>
            <Icon size={22} className={c.icon} />
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${trendBg} ${trendColor}`}>
            <TrendIcon size={12} />
            <span className="text-xs font-semibold">{Math.abs(trend.value)}%</span>
          </div>
        </div>
        <p className="text-xs font-medium text-stone-500 mb-1">{label}</p>
        <p className="text-2xl font-bold text-stone-900">
          {value}
          {unit && <span className="text-sm font-medium text-stone-500 ml-1">{unit}</span>}
        </p>
        <p className="text-[11px] text-stone-400 mt-1">{trend.label}</p>
      </div>
    </div>
  );
}
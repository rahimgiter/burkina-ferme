import { Clock, Egg } from 'lucide-react';

interface Collection {
  id: string;
  date: string;
  totalCollected: number;
  broken: number;
  dirty: number;
  cracked: number;
  forIncubation: number;
  sold: number;
  lot: { id: string; name: string; code: string };
}

export default function RecentCollections({ collections }: { collections: Collection[] }) {
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Dernières collectes</h2>
          <p className="text-sm text-stone-500">{collections.length} enregistrement(s)</p>
        </div>
      </div>

      {collections.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-14 h-14 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Clock size={24} className="text-stone-400" />
          </div>
          <p className="text-sm text-stone-500">Aucune collecte enregistrée</p>
        </div>
      ) : (
        <div className="space-y-2">
          {collections.slice(0, 8).map((c) => {
            const commercial = c.totalCollected - c.broken - c.cracked - c.dirty;
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-stone-50 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                  <Egg size={16} className="text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-900 truncate">
                    {c.totalCollected} œufs
                  </p>
                  <p className="text-xs text-stone-500 truncate">
                    {c.lot.name} · {commercial} commercialisables
                  </p>
                </div>
                <span className="text-xs text-stone-400 whitespace-nowrap">
                  {formatDate(c.date)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
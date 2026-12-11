'use client';

import Link from 'next/link';
import { Mail, MapPin, Phone, User, Plus } from 'lucide-react';

interface Client {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  createdAt: string;
}

export default function ClientDetailHeader({ client }: { client: Client }) {
  const initials = client.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-emerald-900 p-6 sm:p-8 text-white">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-40 -mt-40" />
      </div>

      <div className="relative flex flex-col sm:flex-row items-start gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-2xl font-bold shrink-0">
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold">{client.name}</h1>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-emerald-100/80">
            {client.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={14} />
                {client.phone}
              </span>
            )}
            {client.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail size={14} />
                {client.email}
              </span>
            )}
            {client.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} />
                {client.address}
              </span>
            )}
          </div>

          {client.notes && (
            <p className="text-sm text-emerald-100/70 mt-2 max-w-2xl">{client.notes}</p>
          )}

          <p className="text-xs text-emerald-200/60 mt-3">
            Client depuis le{' '}
            {new Date(client.createdAt).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        <Link
          href="/dashboard/ventes/nouvelle"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-emerald-900 font-semibold rounded-lg hover:bg-emerald-50 transition-colors self-start sm:self-auto shrink-0"
        >
          <Plus size={16} />
          Nouvelle vente
        </Link>
      </div>
    </div>
  );
}
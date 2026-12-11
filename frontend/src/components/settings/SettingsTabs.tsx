'use client';

import { useState } from 'react';
import { Building2, Users, CreditCard, Bell } from 'lucide-react';
import ExploitationTab from './ExploitationTab';
import UsersTab from './UsersTab';
import SubscriptionTab from './SubscriptionTab';

interface Exploitation {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  address: string | null;
  city: string | null;
  country: string;
  currency: string;
  timezone: string;
}

interface UserItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

interface Subscription {
  plan: string;
  planLabel: string;
  status: string;
  since: string | null;
  limits: {
    users: { used: number; max: number };
    exploitations: { used: number; max: number };
  };
}

export default function SettingsTabs({
  exploitation, users, subscription,
}: {
  exploitation: Exploitation | null;
  users: UserItem[];
  subscription: Subscription | null;
}) {
  const [tab, setTab] = useState<'exploitation' | 'users' | 'subscription'>('exploitation');

  if (!exploitation) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
        <p className="text-stone-500">Impossible de charger les parametres.</p>
      </div>
    );
  }

  const tabs = [
    { id: 'exploitation', label: 'Exploitation', icon: Building2 },
    { id: 'users', label: `Utilisateurs (${users.length})`, icon: Users },
    { id: 'subscription', label: 'Abonnement', icon: CreditCard },
  ] as const;

  return (
    <div>
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden mb-4">
        <div className="flex">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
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

      {tab === 'exploitation' && <ExploitationTab exploitation={exploitation} />}
      {tab === 'users' && <UsersTab users={users} />}
      {tab === 'subscription' && <SubscriptionTab subscription={subscription} />}
    </div>
  );
}
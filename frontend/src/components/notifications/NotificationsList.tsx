'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bell, Check, CheckCheck, Trash2, Loader2, ExternalLink, Package, Syringe,
  Egg, Wrench, DollarSign, Ban, Clock,
} from 'lucide-react';
import { getPriorityMeta, formatRelativeTime } from '@/lib/notifications-types';

interface Notification {
  id: string;
  type: string;
  priority: string;
  title: string;
  message: string;
  link: string | null;
  entityType: string | null;
  entityId: string | null;
  isRead: boolean;
  createdAt: string;
}

const TYPE_ICONS: Record<string, any> = {
  low_stock: Package,
  vaccination_due: Syringe,
  vaccination_overdue: Syringe,
  hatching_due: Egg,
  maintenance_due: Wrench,
  maintenance_overdue: Wrench,
  overdue_invoice: DollarSign,
  withdrawal_active: Ban,
  task_overdue: Clock,
};

export default function NotificationsList({
  initialNotifications,
}: {
  initialNotifications: Notification[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'unread'>('unread');
  const [updating, setUpdating] = useState<string | null>(null);
  const [cleaningUp, setCleaningUp] = useState(false);

  const notifications = initialNotifications;
  const filtered = filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markRead = async (id: string) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/proxy/notifications/${id}/read`, {
        method: 'PATCH',
      });
      if (res.ok) router.refresh();
    } finally {
      setUpdating(null);
    }
  };

  const markAll = async () => {
    setCleaningUp(true);
    try {
      const res = await fetch('/api/proxy/notifications/read-all', {
        method: 'PATCH',
      });
      if (res.ok) router.refresh();
    } finally {
      setCleaningUp(false);
    }
  };

  const deleteRead = async () => {
    if (!confirm('Supprimer toutes les notifications lues ?')) return;
    setCleaningUp(true);
    try {
      const res = await fetch('/api/proxy/notifications/read', {
        method: 'DELETE',
      });
      if (res.ok) router.refresh();
    } finally {
      setCleaningUp(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-1.5">
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'unread'
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Non lues ({unreadCount})
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === 'all'
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Toutes ({notifications.length})
          </button>
        </div>

        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAll}
              disabled={cleaningUp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-xs font-medium text-stone-700 transition-colors disabled:opacity-50"
            >
              {cleaningUp ? <Loader2 size={12} className="animate-spin" /> : <CheckCheck size={12} />}
              Tout marquer lu
            </button>
          )}
          {notifications.some((n) => n.isRead) && (
            <button
              onClick={deleteRead}
              disabled={cleaningUp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-xs font-medium text-stone-700 transition-colors disabled:opacity-50"
            >
              <Trash2 size={12} />
              Nettoyer
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell size={28} className="text-stone-400" />
          </div>
          <h3 className="text-lg font-semibold text-stone-900 mb-1">
            {filter === 'unread' ? 'Aucune alerte non lue 🎉' : 'Aucune notification'}
          </h3>
          <p className="text-sm text-stone-500">
            Cliquez sur &laquo; Actualiser les alertes &raquo; pour scanner les conditions actuelles.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {filtered.map((notif) => {
            const priority = getPriorityMeta(notif.priority);
            const Icon = TYPE_ICONS[notif.type] || Bell;
            const isUpdating = updating === notif.id;

            return (
              <div
                key={notif.id}
                className={`p-4 transition-colors ${
                  notif.isRead ? 'opacity-60' : 'bg-white hover:bg-stone-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl ${priority.color} border flex items-center justify-center shrink-0`}>
                    <Icon size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className={`text-sm font-bold ${notif.isRead ? 'text-stone-600' : 'text-stone-900'}`}>
                            {notif.title}
                          </p>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${priority.color}`}>
                            {priority.label}
                          </span>
                          {!notif.isRead && (
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          )}
                        </div>
                        <p className="text-sm text-stone-600">{notif.message}</p>
                        <p className="text-xs text-stone-400 mt-1">
                          {formatRelativeTime(notif.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {notif.link && (
                          <Link
                            href={notif.link}
                            className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-emerald-700 transition-colors"
                            title="Voir le detail"
                          >
                            <ExternalLink size={14} />
                          </Link>
                        )}
                        {!notif.isRead && (
                          <button
                            onClick={() => markRead(notif.id)}
                            disabled={isUpdating}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-stone-500 hover:text-emerald-700 transition-colors disabled:opacity-50"
                            title="Marquer comme lue"
                          >
                            {isUpdating ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Check size={14} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
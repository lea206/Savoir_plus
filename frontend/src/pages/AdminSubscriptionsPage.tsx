import { useMemo, useState } from 'react';
import { CreditCard, Search } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout.tsx';
import { getAdminStore, saveAdminStore, type AdminSubscription } from '../data/adminStore.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface Props { onNavigate: (path: string) => void }

export function AdminSubscriptionsPage({ onNavigate }: Props) {
  const { lang } = useLanguage();
  const fr = lang === 'fr';
  const [data, setData] = useState(getAdminStore);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'tous' | 'actif' | 'expire' | 'resilie'>('tous');

  const subscriptions = useMemo(() => data.subscriptions.filter((item) => {
    const matchesQuery = item.eleve.toLowerCase().includes(query.toLowerCase()) || item.formule.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === 'tous' || item.statut === filter);
  }), [data.subscriptions, filter, query]);

  const updateStatus = (id: string, statut: AdminSubscription['statut']) => {
    const next = { ...data, subscriptions: data.subscriptions.map((item) => item.id === id ? { ...item, statut } : item) };
    saveAdminStore(next);
    setData(next);
  };

  return (
    <AdminLayout title={fr ? 'Abonnements' : 'Subscriptions'} onNavigate={onNavigate}>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: fr ? 'Abonnés actifs' : 'Active subscribers', value: data.subscriptions.filter((x) => x.statut === 'actif').length },
          { label: fr ? 'Abonnements expirés' : 'Expired subscriptions', value: data.subscriptions.filter((x) => x.statut === 'expire').length },
          { label: fr ? 'Paiements simulés' : 'Simulated payments', value: data.subscriptions.reduce((sum, x) => sum + x.montant, 0).toLocaleString('fr-FR') + ' FCFA' },
        ].map((card) => (
          <article key={card.label} className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{card.label}</p><p className="mt-2 text-xl font-extrabold">{card.value}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-3 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-800 px-3"><Search className="h-4 w-4 text-neutral-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={fr ? 'Rechercher un élève…' : 'Search a student…'} className="h-11 w-full bg-transparent text-sm outline-none" /></label>
          <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] px-3 text-sm">
            <option value="tous">{fr ? 'Tous' : 'All'}</option><option value="actif">{fr ? 'Actifs' : 'Active'}</option><option value="expire">{fr ? 'Expirés' : 'Expired'}</option><option value="resilie">{fr ? 'Résiliés' : 'Cancelled'}</option>
          </select>
        </div>

        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {subscriptions.map((item) => (
            <article key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent"><CreditCard className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1"><p className="font-semibold">{item.eleve}</p><p className="text-xs text-neutral-500 dark:text-neutral-400">{item.formule} · {item.montant.toLocaleString('fr-FR')} FCFA · {fr ? 'Fin' : 'End'} {item.dateFin}</p></div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.statut === 'actif' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'}`}>{item.statut}</span>
                {item.statut === 'actif' ? <button type="button" onClick={() => updateStatus(item.id, 'resilie')} className="rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold cursor-pointer dark:border-neutral-700">{fr ? 'Résilier' : 'Cancel'}</button> : <button type="button" onClick={() => updateStatus(item.id, 'actif')} className="rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-white cursor-pointer">{fr ? 'Réactiver' : 'Reactivate'}</button>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}

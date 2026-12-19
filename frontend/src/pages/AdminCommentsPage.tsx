import { useMemo, useState } from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout.tsx';
import { getAdminStore, saveAdminStore } from '../data/adminStore.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface Props { onNavigate: (path: string) => void }

export function AdminCommentsPage({ onNavigate }: Props) {
  const { lang } = useLanguage();
  const fr = lang === 'fr';
  const [data, setData] = useState(getAdminStore);
  const [tab, setTab] = useState<'signales' | 'masques' | 'tous'>('signales');

  const comments = useMemo(() => data.comments.filter((comment) => tab === 'tous' || (tab === 'masques' ? comment.masque : !comment.masque)), [data.comments, tab]);

  const mask = (id: string) => {
    const next = { ...data, comments: data.comments.map((comment) => comment.id === id ? { ...comment, masque: true } : comment) };
    saveAdminStore(next); setData(next);
  };
  const restore = (id: string) => {
    const next = { ...data, comments: data.comments.map((comment) => comment.id === id ? { ...comment, masque: false } : comment) };
    saveAdminStore(next); setData(next);
  };
  const remove = (id: string) => {
    const next = { ...data, comments: data.comments.filter((comment) => comment.id !== id) };
    saveAdminStore(next); setData(next);
  };

  return (
    <AdminLayout title={fr ? 'Modération' : 'Moderation'} onNavigate={onNavigate}>
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {(['signales', 'masques', 'tous'] as const).map((item) => (
          <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${tab === item ? 'bg-accent text-white' : 'border border-neutral-200 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300'}`}>
            {item === 'signales' ? `${fr ? 'Signalés' : 'Reported'} · ${data.comments.filter((x) => !x.masque).length}` : item === 'masques' ? `${fr ? 'Masqués' : 'Masked'} · ${data.comments.filter((x) => x.masque).length}` : (fr ? 'Tous' : 'All')}
          </button>
        ))}
      </div>

      <section className="grid gap-3">
        {comments.map((comment) => (
          <article key={comment.id} className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">{comment.auteur.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()}</div>
              <div className="min-w-0 flex-1"><p className="font-bold">{comment.auteur}</p><p className="text-xs text-neutral-500 dark:text-neutral-400">{comment.leconTitre}</p></div>
              {!comment.masque && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">{fr ? 'Signalé' : 'Reported'}</span>}
            </div>
            <p className="mt-4 text-sm sm:text-base">{comment.texte}</p>
            <div className="mt-4 flex gap-2">
              {comment.masque ? <button type="button" onClick={() => restore(comment.id)} className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold cursor-pointer dark:border-neutral-700">{fr ? 'Garder' : 'Keep'}</button> : <button type="button" onClick={() => mask(comment.id)} className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold text-indigo-600 cursor-pointer dark:border-neutral-700">{fr ? 'Masquer' : 'Hide'}</button>}
              <button type="button" onClick={() => remove(comment.id)} className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-semibold text-red-600 cursor-pointer dark:border-neutral-700">{fr ? 'Supprimer' : 'Delete'}</button>
            </div>
          </article>
        ))}
      </section>
    </AdminLayout>
  );
}

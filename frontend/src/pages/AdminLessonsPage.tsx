import { useMemo, useState } from 'react';
import { BookOpen, Plus, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout.tsx';
import { getAdminStore, saveAdminStore, type AdminLesson } from '../data/adminStore.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface Props { onNavigate: (path: string) => void }

export function AdminLessonsPage({ onNavigate }: Props) {
  const { lang } = useLanguage();
  const fr = lang === 'fr';
  const [data, setData] = useState(getAdminStore);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'tous' | 'publiee' | 'brouillon'>('tous');
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [classe, setClasse] = useState('6e');

  const lessons = useMemo(() => data.lessons.filter((lesson) => {
    const matchesQuery = lesson.titre.toLowerCase().includes(query.toLowerCase()) || lesson.classe.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === 'tous' || lesson.statut === filter);
  }), [data.lessons, filter, query]);

  const save = (nextLessons: AdminLesson[]) => {
    const next = { ...data, lessons: nextLessons };
    saveAdminStore(next);
    setData(next);
  };

  const addLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    save([...data.lessons, { id: `lec-local-${Date.now()}`, titre: title.trim(), classe, statut: 'brouillon', nombreVues: 0, auteur: 'Administrateur démo' }]);
    setTitle(''); setClasse('6e'); setCreating(false);
  };

  return (
    <AdminLayout title={fr ? 'Leçons' : 'Lessons'} onNavigate={onNavigate}>
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-3 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-800 px-3"><Search className="h-4 w-4 text-neutral-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={fr ? 'Rechercher une leçon…' : 'Search a lesson…'} className="h-11 w-full bg-transparent text-sm outline-none" /></label>
          <button type="button" onClick={() => setCreating(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white cursor-pointer"><Plus className="h-4 w-4" />{fr ? 'Nouvelle leçon' : 'New lesson'}</button>
        </div>

        <div className="mb-4 flex gap-2 overflow-x-auto">
          {(['tous', 'publiee', 'brouillon'] as const).map((item) => (
            <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${filter === item ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950' : 'border border-neutral-200 text-neutral-600 dark:border-neutral-700 dark:text-neutral-300'}`}>
              {item === 'tous' ? (fr ? 'Toutes' : 'All') : item === 'publiee' ? (fr ? 'Publiées' : 'Published') : (fr ? 'Brouillons' : 'Drafts')}
            </button>
          ))}
        </div>

        {creating && (
          <form onSubmit={addLesson} className="mb-4 grid gap-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-3 sm:grid-cols-[1fr_180px_auto]">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={fr ? 'Titre de la leçon' : 'Lesson title'} className="h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent px-3 text-sm outline-none" />
            <select value={classe} onChange={(e) => setClasse(e.target.value)} className="h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] px-3 text-sm"><option>6e</option><option>5e</option><option>4e</option><option>3e</option><option>Terminale</option><option>Form 5</option><option>Upper Sixth</option></select>
            <button type="submit" className="h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-white cursor-pointer">{fr ? 'Créer' : 'Create'}</button>
          </form>
        )}

        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {lessons.map((lesson) => (
            <article key={lesson.id} className="flex items-center gap-3 py-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent"><BookOpen className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{lesson.titre}</p><p className="text-xs text-neutral-500 dark:text-neutral-400">{lesson.classe} · {lesson.auteur} · {lesson.nombreVues} {fr ? 'vues' : 'views'}</p></div>
              <button type="button" onClick={() => save(data.lessons.map((item) => item.id === lesson.id ? { ...item, statut: item.statut === 'publiee' ? 'brouillon' : 'publiee' } : item))} className={`rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${lesson.statut === 'publiee' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'}`}>{lesson.statut === 'publiee' ? (fr ? 'Publiée' : 'Published') : (fr ? 'Brouillon' : 'Draft')}</button>
              <button type="button" aria-label={fr ? 'Supprimer' : 'Delete'} onClick={() => save(data.lessons.filter((item) => item.id !== lesson.id))} className="flex h-9 w-9 items-center justify-center rounded-xl text-red-500 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
            </article>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}

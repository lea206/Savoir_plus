import { useMemo, useState } from 'react';
import { GraduationCap, Search } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout.tsx';
import { getAdminStore, saveAdminStore } from '../data/adminStore.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface Props { onNavigate: (path: string) => void }

export function AdminUsersPage({ onNavigate }: Props) {
  const { lang } = useLanguage();
  const fr = lang === 'fr';
  const [data, setData] = useState(getAdminStore);
  const [query, setQuery] = useState('');

  const users = useMemo(() => data.students.filter((student) => `${student.prenom} ${student.nom} ${student.courriel} ${student.classe}`.toLowerCase().includes(query.toLowerCase())), [data.students, query]);

  const toggle = (id: string) => {
    const next = { ...data, students: data.students.map((student) => student.id === id ? { ...student, actif: !student.actif } : student) };
    saveAdminStore(next); setData(next);
  };

  return (
    <AdminLayout title={fr ? 'Élèves' : 'Students'} onNavigate={onNavigate}>
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-3 sm:p-5">
        <label className="mb-4 flex items-center gap-2 rounded-xl border border-neutral-200 px-3 dark:border-neutral-800"><Search className="h-4 w-4 text-neutral-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={fr ? 'Rechercher un élève…' : 'Search a student…'} className="h-11 w-full bg-transparent text-sm outline-none" /></label>
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {users.map((student) => (
            <article key={student.id} className="flex items-center gap-3 py-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xs font-bold text-white dark:bg-white dark:text-neutral-950">{student.prenom[0]}{student.nom[0]}</div>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{student.prenom} {student.nom}</p><p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{student.courriel} · {student.classe}</p></div>
              <button type="button" onClick={() => toggle(student.id)} className={`rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer ${student.actif ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300'}`}>{student.actif ? (fr ? 'Actif' : 'Active') : (fr ? 'Désactivé' : 'Inactive')}</button>
            </article>
          ))}
        </div>
      </section>
    </AdminLayout>
  );
}

import { useState } from 'react';
import { ChevronDown, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout.tsx';
import { getAdminStore, saveAdminStore, type AdminTaxonomyData } from '../data/adminStore.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

type Level = 'systeme' | 'cycle' | 'classe' | 'matiere' | 'chapitre';
interface Props { onNavigate: (path: string) => void }

export function AdminTaxonomyPage({ onNavigate }: Props) {
  const { lang } = useLanguage();
  const fr = lang === 'fr';
  const [data, setData] = useState(getAdminStore);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['sys-fr', 'cyc-fr-2', 'cls-tle']));
  const [level, setLevel] = useState<Level>('classe');
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('cyc-fr-1');

  const saveTaxonomy = (taxonomy: AdminTaxonomyData) => {
    const next = { ...data, taxonomy }; saveAdminStore(next); setData(next);
  };

  const toggle = (id: string) => setExpanded((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });

  const parents = level === 'cycle' ? data.taxonomy.systemes.map((x) => ({ id: x.id, nom: x.nom }))
    : level === 'classe' ? data.taxonomy.cycles.map((x) => ({ id: x.id, nom: x.nom }))
    : level === 'matiere' ? data.taxonomy.classes.map((x) => ({ id: x.id, nom: x.nom }))
    : level === 'chapitre' ? data.taxonomy.matieres.map((x) => ({ id: x.id, nom: x.nom })) : [];

  const addItem = (e: React.FormEvent) => {
    e.preventDefault(); if (!name.trim()) return;
    const taxonomy = structuredClone(data.taxonomy);
    if (level === 'systeme') taxonomy.systemes.push({ id: `sys-${Date.now()}`, nom: name.trim() });
    if (level === 'cycle') taxonomy.cycles.push({ id: `cyc-${Date.now()}`, nom: name.trim(), systemeId: parentId });
    if (level === 'classe') taxonomy.classes.push({ id: `cls-${Date.now()}`, nom: name.trim(), cycleId: parentId });
    if (level === 'matiere') taxonomy.matieres.push({ id: `mat-${Date.now()}`, nom: name.trim(), classeId: parentId });
    if (level === 'chapitre') taxonomy.chapitres.push({ id: `chap-${Date.now()}`, titre: name.trim(), matiereId: parentId });
    saveTaxonomy(taxonomy); setName('');
  };

  const editName = (levelName: Level, id: string, current: string) => {
    const value = window.prompt(fr ? 'Nouveau nom' : 'New name', current);
    if (!value?.trim()) return;
    const taxonomy = structuredClone(data.taxonomy);
    if (levelName === 'systeme') taxonomy.systemes = taxonomy.systemes.map((x) => x.id === id ? { ...x, nom: value.trim() } : x);
    if (levelName === 'cycle') taxonomy.cycles = taxonomy.cycles.map((x) => x.id === id ? { ...x, nom: value.trim() } : x);
    if (levelName === 'classe') taxonomy.classes = taxonomy.classes.map((x) => x.id === id ? { ...x, nom: value.trim() } : x);
    if (levelName === 'matiere') taxonomy.matieres = taxonomy.matieres.map((x) => x.id === id ? { ...x, nom: value.trim() } : x);
    if (levelName === 'chapitre') taxonomy.chapitres = taxonomy.chapitres.map((x) => x.id === id ? { ...x, titre: value.trim() } : x);
    saveTaxonomy(taxonomy);
  };

  const deleteItem = (levelName: Level, id: string) => {
    if (!window.confirm(fr ? 'Supprimer cet élément ?' : 'Delete this item?')) return;
    const taxonomy = structuredClone(data.taxonomy);
    if (levelName === 'systeme') {
      const cycleIds = taxonomy.cycles.filter((x) => x.systemeId === id).map((x) => x.id);
      const classIds = taxonomy.classes.filter((x) => cycleIds.includes(x.cycleId)).map((x) => x.id);
      const matiereIds = taxonomy.matieres.filter((x) => classIds.includes(x.classeId)).map((x) => x.id);
      taxonomy.systemes = taxonomy.systemes.filter((x) => x.id !== id); taxonomy.cycles = taxonomy.cycles.filter((x) => x.systemeId !== id); taxonomy.classes = taxonomy.classes.filter((x) => !cycleIds.includes(x.cycleId)); taxonomy.matieres = taxonomy.matieres.filter((x) => !classIds.includes(x.classeId)); taxonomy.chapitres = taxonomy.chapitres.filter((x) => !matiereIds.includes(x.matiereId));
    }
    if (levelName === 'cycle') {
      const classIds = taxonomy.classes.filter((x) => x.cycleId === id).map((x) => x.id); const matiereIds = taxonomy.matieres.filter((x) => classIds.includes(x.classeId)).map((x) => x.id);
      taxonomy.cycles = taxonomy.cycles.filter((x) => x.id !== id); taxonomy.classes = taxonomy.classes.filter((x) => x.cycleId !== id); taxonomy.matieres = taxonomy.matieres.filter((x) => !classIds.includes(x.classeId)); taxonomy.chapitres = taxonomy.chapitres.filter((x) => !matiereIds.includes(x.matiereId));
    }
    if (levelName === 'classe') {
      const matiereIds = taxonomy.matieres.filter((x) => x.classeId === id).map((x) => x.id); taxonomy.classes = taxonomy.classes.filter((x) => x.id !== id); taxonomy.matieres = taxonomy.matieres.filter((x) => x.classeId !== id); taxonomy.chapitres = taxonomy.chapitres.filter((x) => !matiereIds.includes(x.matiereId));
    }
    if (levelName === 'matiere') { const ids = taxonomy.chapitres.filter((x) => x.matiereId === id).map((x) => x.id); taxonomy.matieres = taxonomy.matieres.filter((x) => x.id !== id); taxonomy.chapitres = taxonomy.chapitres.filter((x) => !ids.includes(x.id)); }
    if (levelName === 'chapitre') taxonomy.chapitres = taxonomy.chapitres.filter((x) => x.id !== id);
    saveTaxonomy(taxonomy);
  };

  const ActionButtons = ({ levelName, id, current }: { levelName: Level; id: string; current: string }) => (
    <span className="ml-auto flex shrink-0 items-center gap-1"><button type="button" aria-label={fr ? 'Modifier' : 'Edit'} onClick={() => editName(levelName, id, current)} className="p-1 text-neutral-400 hover:text-accent cursor-pointer"><Pencil className="h-4 w-4" /></button><button type="button" aria-label={fr ? 'Supprimer' : 'Delete'} onClick={() => deleteItem(levelName, id)} className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer"><Trash2 className="h-4 w-4" /></button></span>
  );

  return (
    <AdminLayout title={fr ? 'Arborescence' : 'Taxonomy'} onNavigate={onNavigate}>
      <form onSubmit={addItem} className="mb-4 grid gap-2 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-3 sm:grid-cols-[150px_1fr_1fr_auto]">
        <select value={level} onChange={(e) => setLevel(e.target.value as Level)} className="h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent px-3 text-sm"><option value="systeme">{fr ? 'Système' : 'System'}</option><option value="cycle">{fr ? 'Cycle' : 'Cycle'}</option><option value="classe">{fr ? 'Classe' : 'Class'}</option><option value="matiere">{fr ? 'Matière' : 'Subject'}</option><option value="chapitre">{fr ? 'Chapitre' : 'Chapter'}</option></select>
        {level !== 'systeme' && <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent px-3 text-sm">{parents.map((item) => <option key={item.id} value={item.id}>{item.nom}</option>)}</select>}
        {level === 'systeme' && <div />}
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={fr ? 'Nom du nouvel élément' : 'New item name'} className="h-11 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent px-3 text-sm" />
        <button type="submit" className="h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-white"><Plus className="mr-1 inline h-4 w-4" />{fr ? 'Ajouter' : 'Add'}</button>
      </form>

      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-2 sm:p-4">
        {data.taxonomy.systemes.map((systeme) => (
          <div key={systeme.id} className="border-b border-neutral-200 py-2 last:border-0 dark:border-neutral-800">
            <div className="flex items-center gap-2 px-2 py-2"><button type="button" onClick={() => toggle(systeme.id)}>{expanded.has(systeme.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</button><span className="font-bold">{systeme.nom}</span><span className="text-xs text-neutral-500">{data.taxonomy.cycles.filter((x) => x.systemeId === systeme.id).length} {fr ? 'cycles' : 'cycles'}</span><ActionButtons levelName="systeme" id={systeme.id} current={systeme.nom} /></div>
            {expanded.has(systeme.id) && <div className="ml-5 border-l border-neutral-200 pl-3 dark:border-neutral-800">{data.taxonomy.cycles.filter((x) => x.systemeId === systeme.id).map((cycle) => (
              <div key={cycle.id} className="py-2"><div className="flex items-center gap-2 px-2"><button type="button" onClick={() => toggle(cycle.id)}>{expanded.has(cycle.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</button><span className="font-semibold">{cycle.nom}</span><span className="text-xs text-neutral-500">{data.taxonomy.classes.filter((x) => x.cycleId === cycle.id).length} {fr ? 'classes' : 'classes'}</span><ActionButtons levelName="cycle" id={cycle.id} current={cycle.nom} /></div>
                {expanded.has(cycle.id) && <div className="ml-5 border-l border-neutral-200 pl-3 dark:border-neutral-800">{data.taxonomy.classes.filter((x) => x.cycleId === cycle.id).map((classe) => (
                  <div key={classe.id} className="py-2"><div className="flex items-center gap-2 px-2"><button type="button" onClick={() => toggle(classe.id)}>{expanded.has(classe.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</button><span className="font-semibold">{classe.nom}</span><span className="text-xs text-neutral-500">{data.taxonomy.matieres.filter((x) => x.classeId === classe.id).length} {fr ? 'matières' : 'subjects'}</span><ActionButtons levelName="classe" id={classe.id} current={classe.nom} /></div>
                    {expanded.has(classe.id) && <div className="ml-5 border-l border-neutral-200 pl-3 dark:border-neutral-800">{data.taxonomy.matieres.filter((x) => x.classeId === classe.id).map((matiere) => (
                      <div key={matiere.id} className="py-2"><div className="flex items-center gap-2 px-2"><button type="button" onClick={() => toggle(matiere.id)}>{expanded.has(matiere.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</button><span className="font-semibold">{matiere.nom}</span><span className="text-xs text-neutral-500">{data.taxonomy.chapitres.filter((x) => x.matiereId === matiere.id).length} {fr ? 'chapitres' : 'chapters'}</span><ActionButtons levelName="matiere" id={matiere.id} current={matiere.nom} /></div>
                        {expanded.has(matiere.id) && <div className="ml-5 border-l border-neutral-200 pl-3 dark:border-neutral-800">{data.taxonomy.chapitres.filter((x) => x.matiereId === matiere.id).map((chapitre) => (
                          <div key={chapitre.id} className="flex items-center gap-2 px-2 py-2"><ChevronRight className="h-4 w-4 text-neutral-400" /><span className="text-sm">{chapitre.titre}</span><ActionButtons levelName="chapitre" id={chapitre.id} current={chapitre.titre} /></div>
                        ))}</div>}
                      </div>
                    ))}</div>}
                  </div>
                ))}</div>}
              </div>
            ))}</div>}
          </div>
        ))}
      </section>
    </AdminLayout>
  );
}

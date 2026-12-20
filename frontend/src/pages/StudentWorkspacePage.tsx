import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { StudentSection } from '../components/workspace/types.ts';
import { WorkspaceBottomDock } from '../components/workspace/WorkspaceBottomDock.tsx';
import { WorkspaceCatalogView } from '../components/workspace/WorkspaceCatalogView.tsx';
import { WorkspaceExamsView } from '../components/workspace/WorkspaceExamsView.tsx';
import { WorkspaceHeader } from '../components/workspace/WorkspaceHeader.tsx';
import {
  type SearchAccessFilter,
  type SearchProgressFilter,
  type SearchSortOption,
  WorkspaceHomeView,
} from '../components/workspace/WorkspaceHomeView.tsx';
import { WorkspaceProfileView } from '../components/workspace/WorkspaceProfileView.tsx';
import { WorkspaceProgressView } from '../components/workspace/WorkspaceProgressView.tsx';
import { WorkspaceSidebar } from '../components/workspace/WorkspaceSidebar.tsx';
import { WorkspaceSkeleton } from '../components/workspace/WorkspaceSkeleton.tsx';
import { WorkspaceWatchLaterView } from '../components/workspace/WorkspaceWatchLaterView.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import type {
  Abonnement,
  ChapterProgressItem,
  FormuleAbonnement,
  LeconEnrichie,
  Paiement,
  TaxonomyBundle,
  UserPublic,
} from '../types.ts';

export type { StudentSection };

interface StudentWorkspacePageProps {
  section: StudentSection;
  onNavigate: (path: string) => void;
}

export function StudentWorkspacePage({ section, onNavigate }: StudentWorkspacePageProps) {
  const { user, token, logout, updateUser, apiFetch } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [taxonomy, setTaxonomy] = useState<TaxonomyBundle | null>(null);

  // Accueil state (strictly scoped to user's class)
  const [enCours, setEnCours] = useState<LeconEnrichie[]>([]);
  const [hasSub, setHasSub] = useState(false);

  // Catalogue drilldown state (within user's class: Matière -> Chapitre)
  const [catMatiereId, setCatMatiereId] = useState<string>('');
  const [catChapitreId, setCatChapitreId] = useState<string>('');
  const [catLessons, setCatLessons] = useState<LeconEnrichie[]>([]);
  const [catPage, setCatPage] = useState(1);
  const [catTotalPages, setCatTotalPages] = useState(1);

  // Integrated Home search & filter state (within user's class)
  const [searchQ, setSearchQ] = useState('');
  const [searchMatiereId, setSearchMatiereId] = useState('');
  const [searchChapitreId, setSearchChapitreId] = useState('');
  const [searchAccess, setSearchAccess] = useState<SearchAccessFilter>('');
  const [searchProgress, setSearchProgress] = useState<SearchProgressFilter>('');
  const [searchSort, setSearchSort] = useState<SearchSortOption>('recent');
  const [searchResults, setSearchResults] = useState<LeconEnrichie[]>([]);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchPage, setSearchPage] = useState(1);
  const [searchTotalPages, setSearchTotalPages] = useState(1);

  // Watch later & History
  const [watchLater, setWatchLater] = useState<LeconEnrichie[]>([]);
  const [historique, setHistorique] = useState<LeconEnrichie[]>([]);
  const [chapterProgress, setChapterProgress] = useState<ChapterProgressItem[]>([]);

  // Profile & Subscriptions
  const [profPrenom, setProfPrenom] = useState(user?.prenom || '');
  const [profNom, setProfNom] = useState(user?.nom || '');
  const [profSystemeId, setProfSystemeId] = useState(user?.systemeId || '');
  const [profCycleId, setProfCycleId] = useState(user?.cycleId || '');
  const [profClasseId, setProfClasseId] = useState(user?.classeId || '');
  const [profPass, setProfPass] = useState('');
  const [profFeedback, setProfFeedback] = useState<string | null>(null);
  const [profError, setProfError] = useState<string | null>(null);

  const [formules, setFormules] = useState<FormuleAbonnement[]>([]);
  const [abonnements, setAbonnements] = useState<Abonnement[]>([]);
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [selectedFormuleId, setSelectedFormuleId] = useState('');
  const [momoPhone, setMomoPhone] = useState('');
  const [momoOp, setMomoOp] = useState<'MTN MoMo' | 'Orange Money'>('MTN MoMo');
  const [subFeedback, setSubFeedback] = useState<string | null>(null);
  const [subError, setSubError] = useState<string | null>(null);
  const [submittingMomo, setSubmittingMomo] = useState(false);

  const loadBase = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [tax, acc] = await Promise.all([
        apiFetch<TaxonomyBundle>('/api/catalogue/taxonomie'),
        apiFetch<{
          nouveautesClasse: LeconEnrichie[];
          enCours: LeconEnrichie[];
          hasActiveSubscription: boolean;
        }>('/api/accueil'),
      ]);
      setTaxonomy(tax);
      setEnCours(acc.enCours);
      setHasSub(acc.hasActiveSubscription);
    } catch {
      // Handled cleanly (401 clears session via AuthContext)
    } finally {
      setLoading(false);
    }
  }, [apiFetch, token]);

  // Whenever user or their classeId changes, sync profile state, reset filters, and reload class-scoped data
  useEffect(() => {
    if (!user || !token) return;
    setProfPrenom(user.prenom);
    setProfNom(user.nom);
    setProfSystemeId(user.systemeId);
    setProfCycleId(user.cycleId);
    setProfClasseId(user.classeId);
    setCatMatiereId('');
    setCatChapitreId('');
    setCatPage(1);
    setSearchQ('');
    setSearchMatiereId('');
    setSearchChapitreId('');
    setSearchAccess('');
    setSearchProgress('');
    setSearchSort('recent');
    setSearchPage(1);
    loadBase();
  }, [user?.id, user?.classeId, token, loadBase]);

  // Keep Cycle and Class synchronized when the user changes System or Cycle in Profile
  const handleProfSystemeChange = (nextSystemeId: string) => {
    setProfSystemeId(nextSystemeId);
    if (!taxonomy) return;
    const firstCycle = taxonomy.cycles.find((cy) => cy.systemeId === nextSystemeId);
    if (firstCycle) {
      setProfCycleId(firstCycle.id);
      const firstClass = taxonomy.classes.find((c) => c.cycleId === firstCycle.id);
      if (firstClass) setProfClasseId(firstClass.id);
    }
  };

  const handleProfCycleChange = (nextCycleId: string) => {
    setProfCycleId(nextCycleId);
    if (!taxonomy) return;
    const firstClass = taxonomy.classes.find((c) => c.cycleId === nextCycleId);
    if (firstClass) setProfClasseId(firstClass.id);
  };

  // Fetch catalogue lessons strictly for the user's class
  useEffect(() => {
    if (section !== 'catalogue' || !user || !token) return;
    const params = new URLSearchParams();
    if (catMatiereId) params.set('matiereId', catMatiereId);
    if (catChapitreId) params.set('chapitreId', catChapitreId);
    params.set('page', String(catPage));
    params.set('limit', '9');

    apiFetch<{ lecons: LeconEnrichie[]; pagination: { totalPages: number } }>(
      `/api/catalogue/lecons?${params.toString()}`
    )
      .then((res) => {
        setCatLessons(res.lecons);
        setCatTotalPages(res.pagination.totalPages);
      })
      .catch(() => {});
  }, [section, user?.classeId, token, catMatiereId, catChapitreId, catPage, apiFetch]);

  // Fetch integrated search & filter results directly for Home (strictly scoped to user's class)
  useEffect(() => {
    if (section !== 'accueil' || !user || !token) return;
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (searchMatiereId) params.set('matiereId', searchMatiereId);
    if (searchChapitreId) params.set('chapitreId', searchChapitreId);
    if (searchAccess) params.set('acces', searchAccess);
    if (searchProgress) params.set('progression', searchProgress);
    if (searchSort) params.set('sort', searchSort);
    params.set('page', String(searchPage));
    params.set('limit', '9');

    apiFetch<{ lecons: LeconEnrichie[]; pagination: { total: number; totalPages: number } }>(
      `/api/recherche?${params.toString()}`
    )
      .then((res) => {
        setSearchResults(res.lecons);
        setSearchTotal(res.pagination.total);
        setSearchTotalPages(res.pagination.totalPages);
      })
      .catch(() => {});
  }, [
    section,
    user?.classeId,
    token,
    searchQ,
    searchMatiereId,
    searchChapitreId,
    searchAccess,
    searchProgress,
    searchSort,
    searchPage,
    apiFetch,
  ]);

  const handleResetHomeFilters = useCallback(() => {
    setSearchQ('');
    setSearchMatiereId('');
    setSearchChapitreId('');
    setSearchAccess('');
    setSearchProgress('');
    setSearchSort('recent');
    setSearchPage(1);
  }, []);

  const fetchWatchLater = useCallback(async () => {
    if (!token) return;
    try {
      const res = await apiFetch<{ lecons: LeconEnrichie[] }>('/api/plus-tard');
      setWatchLater(res.lecons);
    } catch {
      // Handled cleanly
    }
  }, [apiFetch, token]);

  useEffect(() => {
    if (section === 'plus-tard' && user && token) {
      fetchWatchLater();
    }
  }, [section, user?.classeId, token, fetchWatchLater]);

  useEffect(() => {
    if (section === 'progression' && user && token) {
      apiFetch<{ historique: LeconEnrichie[]; chapterProgress: ChapterProgressItem[] }>(
        '/api/historique'
      )
        .then((res) => {
          setHistorique(res.historique);
          setChapterProgress(res.chapterProgress);
        })
        .catch(() => {});
    }
  }, [section, user?.classeId, token, apiFetch]);

  const fetchSubscriptions = useCallback(async () => {
    if (!token) return;
    try {
      const res = await apiFetch<{
        formules: FormuleAbonnement[];
        abonnements: Abonnement[];
        paiements: Paiement[];
        hasActiveSubscription: boolean;
      }>('/api/abonnements');
      setFormules(res.formules);
      setAbonnements(res.abonnements);
      setPaiements(res.paiements);
      setHasSub(res.hasActiveSubscription);
      if (!selectedFormuleId && res.formules[0]) {
        setSelectedFormuleId(res.formules[0].id);
      }
    } catch {
      // Handled cleanly
    }
  }, [apiFetch, token, selectedFormuleId]);

  useEffect(() => {
    if (section === 'profil' && user && token) {
      fetchSubscriptions();
    }
  }, [section, user?.classeId, token, fetchSubscriptions]);

  const handleRemoveWatchLater = async (leconId: string) => {
    try {
      await apiFetch(`/api/plus-tard/${leconId}`, { method: 'DELETE' });
      setWatchLater((prev) => prev.filter((l) => l.id !== leconId));
    } catch {
      // Handled cleanly
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfFeedback(null);
    setProfError(null);
    try {
      const res = await apiFetch<{ user: UserPublic }>('/api/profil', {
        method: 'PUT',
        body: JSON.stringify({
          prenom: profPrenom,
          nom: profNom,
          classeId: profClasseId,
          ...(profPass ? { motDePasse: profPass } : {}),
        }),
      });
      updateUser(res.user);
      setProfPass('');
      setProfFeedback(t.workspace.profileSaved);
    } catch (err) {
      setProfError((err as Error).message);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubFeedback(null);
    setSubError(null);
    setSubmittingMomo(true);
    try {
      const res = await apiFetch<{ abonnement: Abonnement; paiement: Paiement }>('/api/abonnements', {
        method: 'POST',
        body: JSON.stringify({
          formuleId: selectedFormuleId,
          numeroMobileMoney: momoPhone,
          operateur: momoOp,
        }),
      });
      setMomoPhone('');
      setSubFeedback(t.workspace.momoSuccess.replace('{ref}', res.paiement.reference));
      fetchSubscriptions();
    } catch (err) {
      setSubError((err as Error).message);
      fetchSubscriptions();
    } finally {
      setSubmittingMomo(false);
    }
  };

  const handleSubAction = async (subId: string, action: 'resilier' | 'reactiver') => {
    setSubFeedback(null);
    setSubError(null);
    try {
      await apiFetch(`/api/abonnements/${subId}`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      });
      setSubFeedback(
        action === 'resilier' ? t.workspace.subCancelledMsg : t.workspace.subReactivatedMsg
      );
      fetchSubscriptions();
    } catch (err) {
      setSubError((err as Error).message);
    }
  };

  // Subjects & Chapters strictly filtered to the authenticated user's class
  const classMatieres = useMemo(
    () => (taxonomy && user ? taxonomy.matieres.filter((m) => m.classeId === user.classeId) : []),
    [taxonomy, user]
  );

  const catChapitresList = useMemo(() => {
    if (!taxonomy) return [];
    const allowedMatIds = new Set(classMatieres.map((m) => m.id));
    return taxonomy.chapitres.filter(
      (ch) => allowedMatIds.has(ch.matiereId) && (!catMatiereId || ch.matiereId === catMatiereId)
    );
  }, [taxonomy, classMatieres, catMatiereId]);

  const searchChapitresList = useMemo(() => {
    if (!taxonomy) return [];
    const allowedMatIds = new Set(classMatieres.map((m) => m.id));
    return taxonomy.chapitres.filter(
      (ch) => allowedMatIds.has(ch.matiereId) && (!searchMatiereId || ch.matiereId === searchMatiereId)
    );
  }, [taxonomy, classMatieres, searchMatiereId]);

  if (loading || !taxonomy) {
    return <WorkspaceSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] text-[#111827] dark:text-[#F3F4F6]">
      <WorkspaceHeader
        user={user}
        section={section}
        searchQ={searchQ}
        onChangeSearch={(q) => {
          setSearchQ(q);
          setSearchPage(1);
        }}
        onNavigate={onNavigate}
        onLogout={logout}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 pb-24 lg:py-6 grid gap-8 lg:grid-cols-12">
        <WorkspaceSidebar user={user} hasSub={hasSub} section={section} onNavigate={onNavigate} />

        <main className="lg:col-span-9 space-y-7 min-w-0">
          {section === 'accueil' && (
            <WorkspaceHomeView
              user={user}
              enCours={enCours}
              classMatieres={classMatieres}
              searchQ={searchQ}
              searchMatiereId={searchMatiereId}
              searchChapitreId={searchChapitreId}
              searchAccess={searchAccess}
              searchProgress={searchProgress}
              searchSort={searchSort}
              searchChapitres={searchChapitresList}
              searchResults={searchResults}
              searchTotal={searchTotal}
              searchPage={searchPage}
              searchTotalPages={searchTotalPages}
              onChangeSearchQ={setSearchQ}
              onChangeMatiere={setSearchMatiereId}
              onChangeChapitre={setSearchChapitreId}
              onChangeAccess={setSearchAccess}
              onChangeProgress={setSearchProgress}
              onChangeSort={setSearchSort}
              onChangePage={setSearchPage}
              onResetFilters={handleResetHomeFilters}
              onNavigate={onNavigate}
            />
          )}

          {section === 'catalogue' && (
            <WorkspaceCatalogView
              user={user}
              matieresList={classMatieres}
              chapitresList={catChapitresList}
              catMatiereId={catMatiereId}
              catChapitreId={catChapitreId}
              catLessons={catLessons}
              catPage={catPage}
              catTotalPages={catTotalPages}
              onSelectMatiere={setCatMatiereId}
              onSelectChapitre={setCatChapitreId}
              onChangePage={setCatPage}
              onNavigate={onNavigate}
            />
          )}

          {section === 'annales' && <WorkspaceExamsView user={user} />}

          {section === 'plus-tard' && (
            <WorkspaceWatchLaterView
              watchLater={watchLater}
              onNavigate={onNavigate}
              onRemoveWatchLater={handleRemoveWatchLater}
            />
          )}

          {section === 'progression' && (
            <WorkspaceProgressView
              user={user}
              chapterProgress={chapterProgress}
              historique={historique}
              onNavigate={onNavigate}
            />
          )}

          {section === 'profil' && (
            <WorkspaceProfileView
              taxonomy={taxonomy}
              profPrenom={profPrenom}
              profNom={profNom}
              profSystemeId={profSystemeId}
              profCycleId={profCycleId}
              profClasseId={profClasseId}
              profPass={profPass}
              profFeedback={profFeedback}
              profError={profError}
              onChangePrenom={setProfPrenom}
              onChangeNom={setProfNom}
              onChangeSystemeId={handleProfSystemeChange}
              onChangeCycleId={handleProfCycleChange}
              onChangeClasseId={setProfClasseId}
              onChangePass={setProfPass}
              onSaveProfile={handleSaveProfile}
              hasSub={hasSub}
              formules={formules}
              abonnements={abonnements}
              paiements={paiements}
              selectedFormuleId={selectedFormuleId}
              momoPhone={momoPhone}
              momoOp={momoOp}
              subFeedback={subFeedback}
              subError={subError}
              submittingMomo={submittingMomo}
              onSelectFormule={setSelectedFormuleId}
              onChangeMomoOp={setMomoOp}
              onChangeMomoPhone={setMomoPhone}
              onSubscribe={handleSubscribe}
              onSubAction={handleSubAction}
            />
          )}
        </main>
      </div>

      <WorkspaceBottomDock section={section} onNavigate={onNavigate} />
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { VitrineCatalogPreview } from '../components/vitrine/VitrineCatalogPreview.tsx';
import { VitrineHero } from '../components/vitrine/VitrineHero.tsx';
import { VitrineMethodBento } from '../components/vitrine/VitrineMethodBento.tsx';
import { VitrineNavbar } from '../components/vitrine/VitrineNavbar.tsx';
import { VitrinePlans } from '../components/vitrine/VitrinePlans.tsx';
import { VitrineSkeleton } from '../components/vitrine/VitrineSkeleton.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import type { FormuleAbonnement, LeconEnrichie, TaxonomyBundle } from '../types.ts';

interface VitrineData {
  taxonomie: TaxonomyBundle;
  apercuLecons: LeconEnrichie[];
  formules: FormuleAbonnement[];
}

interface VitrinePageProps {
  onNavigate: (path: string) => void;
}

export function VitrinePage({ onNavigate }: VitrinePageProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [data, setData] = useState<VitrineData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/vitrine');
        const json = (await res.json()) as VitrineData;
        if (active) setData(json);
      } finally {
        if (active) setLoading(false);
      }
    }, 260);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const filteredLessons = useMemo(() => {
    if (!data) return [];
    if (selectedClassId === 'all') return data.apercuLecons.slice(0, 6);
    return data.apercuLecons.filter((l) => l.classeId === selectedClassId).slice(0, 6);
  }, [data, selectedClassId]);

  if (loading || !data) {
    return <VitrineSkeleton />;
  }

  const handleLessonClick = (lessonId: string) => {
    if (user) {
      onNavigate(`/app/lecon/${lessonId}`);
    } else {
      onNavigate('/connexion');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F3F4F6]">
      <VitrineNavbar user={user} scrolled={scrolled} onNavigate={onNavigate} />

      <main>
        <VitrineHero user={user} onNavigate={onNavigate} />

        <VitrineCatalogPreview
          classes={data.taxonomie.classes}
          lessons={filteredLessons}
          selectedClassId={selectedClassId}
          onSelectClass={setSelectedClassId}
          onLessonClick={handleLessonClick}
        />

        <VitrineMethodBento />

        <VitrinePlans formules={data.formules} user={user} onNavigate={onNavigate} />
      </main>

      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923]">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-8 py-6 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="font-display text-sm font-bold text-neutral-950 dark:text-white">
            Savoir<span className="text-accent">+</span>
          </span>
          <div className="flex items-center gap-6">
            <a href="#apercu" className="hover:text-neutral-950 dark:hover:text-white">
              {t.vitrine.navCatalog}
            </a>
            <a href="#formules" className="hover:text-neutral-950 dark:hover:text-white">
              {t.vitrine.navPlans}
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/connexion')}
              className="hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              {t.vitrine.footerLogin}
            </button>
          </div>
          <span>{t.vitrine.footerRights.replace('{year}', String(new Date().getFullYear()))}</span>
        </div>
      </footer>
    </div>
  );
}

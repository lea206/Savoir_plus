import { ArrowRight, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { VitrineCatalogPreview } from '../components/vitrine/VitrineCatalogPreview.tsx';
import { VitrineEcosystem } from '../components/vitrine/VitrineEcosystem.tsx';
import { VitrineFaq } from '../components/vitrine/VitrineFaq.tsx';
import { VitrineHero } from '../components/vitrine/VitrineHero.tsx';
import { VitrineMethodBento } from '../components/vitrine/VitrineMethodBento.tsx';
import { VitrineNavbar } from '../components/vitrine/VitrineNavbar.tsx';
import { VitrinePlans } from '../components/vitrine/VitrinePlans.tsx';
import { VitrinePreviewModal } from '../components/vitrine/VitrinePreviewModal.tsx';
import { VitrineTrustSection } from '../components/vitrine/VitrineTrustSection.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { VITRINE_FALLBACK, type VitrineSnapshot } from '../data/vitrineFallback.ts';
import type { LeconEnrichie } from '../types.ts';

interface VitrinePageProps {
  onNavigate: (path: string) => void;
}

export function VitrinePage({ onNavigate }: VitrinePageProps) {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  // Paint instantly using bundled snapshot; hydrate silently from /api/vitrine when available
  const [data, setData] = useState<VitrineSnapshot>(VITRINE_FALLBACK);
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [scrolled, setScrolled] = useState(false);
  const [previewLesson, setPreviewLesson] = useState<LeconEnrichie | null>(null);
  const [legalDialog, setLegalDialog] = useState<'mentions' | 'privacy' | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/vitrine', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: VitrineSnapshot | null) => {
        if (json && json.taxonomie && Array.isArray(json.apercuLecons)) {
          setData(json);
        }
      })
      .catch(() => {
        // Keep instant bundled snapshot (e.g. static Vercel preview or offline)
      });
    return () => controller.abort();
  }, []);

  const filteredLessons = useMemo(() => {
    if (selectedClassId === 'all') return data.apercuLecons.slice(0, 6);
    return data.apercuLecons.filter((l) => l.classeId === selectedClassId).slice(0, 6);
  }, [data, selectedClassId]);

  const handleLessonClick = (lessonId: string) => {
    const found = data.apercuLecons.find((l) => l.id === lessonId);
    if (found) {
      setPreviewLesson(found);
    } else if (user) {
      onNavigate(`/app/lecon/${lessonId}`);
    } else {
      onNavigate('/connexion');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] text-[#111827] dark:text-[#F3F4F6]">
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

        <VitrineEcosystem />

        <VitrineMethodBento />

        <VitrineTrustSection />

        <VitrinePlans formules={data.formules} user={user} onNavigate={onNavigate} />

        <VitrineFaq />

        {/* Closing Call-To-Action Band */}
        <section className="mx-auto max-w-6xl px-4 sm:px-8 py-14 sm:py-16 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
                {lang === 'en'
                  ? 'Ready to boost your exam results?'
                  : 'Prêt à progresser dès aujourd’hui ?'}
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {lang === 'en'
                  ? 'Start free with 6e & 5e lessons, quizzes, and offline study sheets — no card needed.'
                  : 'Crée ton compte gratuit en 30 secondes et accède immédiatement aux cours, QCM et fiches PDF.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate(user ? '/app' : '/connexion')}
                className="btn-sheen inline-flex items-center gap-2 rounded-full bg-accent hover:bg-accent-hover px-6 py-3 text-sm font-semibold text-white cursor-pointer"
              >
                <span>
                  {user
                    ? t.vitrine.heroCtaLoggedIn
                    : lang === 'en'
                      ? 'Create free account'
                      : 'Créer mon compte gratuit'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#apercu"
                className="inline-flex items-center justify-center rounded-full border border-neutral-300 dark:border-neutral-700 px-5 py-3 text-sm font-semibold text-neutral-900 dark:text-white hover:border-neutral-950 dark:hover:border-white"
              >
                {t.vitrine.navCatalog}
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#080808]">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 font-display text-base font-extrabold text-neutral-950 dark:text-white">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[10px] font-extrabold text-white">
                S+
              </span>
              <span>
                Savoir<span className="text-accent">+</span>
              </span>
            </span>
            <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-xs">
              {lang === 'en'
                ? 'Educational video streaming aligned with the Francophone & Anglophone curricula in Cameroon.'
                : 'Plateforme vidéo éducative alignée sur les programmes francophone et anglophone du Cameroun.'}
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-neutral-950 dark:text-white">
              {lang === 'en' ? 'Navigation' : 'Navigation'}
            </p>
            <ul className="space-y-1.5 text-neutral-500 dark:text-neutral-400">
              <li>
                <a href="#apercu" className="hover:text-accent">
                  {t.vitrine.navCatalog}
                </a>
              </li>
              <li>
                <a href="#atouts" className="hover:text-accent">
                  {lang === 'en' ? 'Revision tools' : 'Atouts pédagogiques'}
                </a>
              </li>
              <li>
                <a href="#formules" className="hover:text-accent">
                  {t.vitrine.navPlans}
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-accent">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-neutral-950 dark:text-white">
              {lang === 'en' ? 'Curricula' : 'Programmes'}
            </p>
            <ul className="space-y-1.5 text-neutral-500 dark:text-neutral-400">
              <li>{lang === 'en' ? 'Francophone (6e – Terminale)' : 'Francophone (6e – Terminale)'}</li>
              <li>{lang === 'en' ? 'Anglophone (Form 1 – Upper Sixth)' : 'Anglophone (Form 1 – Upper Sixth)'}</li>
              <li>BEPC · Probatoire · Baccalauréat</li>
              <li>GCE O-Level · GCE A-Level</li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-neutral-950 dark:text-white">
              {lang === 'en' ? 'Support & Legal' : 'Support & Légal'}
            </p>
            <ul className="space-y-1.5 text-neutral-500 dark:text-neutral-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate(user ? '/app' : '/connexion')}
                  className="hover:text-accent cursor-pointer"
                >
                  {t.vitrine.navWorkspace}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalDialog('mentions')}
                  className="hover:text-accent cursor-pointer"
                >
                  {lang === 'en' ? 'Legal notice' : 'Mentions légales'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalDialog('privacy')}
                  className="hover:text-accent cursor-pointer"
                >
                  {lang === 'en' ? 'Privacy policy' : 'Confidentialité'}
                </button>
              </li>
              <li>
                <a href="mailto:support@savoirplus.cm" className="hover:text-accent">
                  support@savoirplus.cm
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-800/80">
          <div className="mx-auto max-w-6xl px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-500">
            <span>{t.vitrine.footerRights.replace('{year}', String(new Date().getFullYear()))}</span>
            <span>{lang === 'en' ? 'Cameroun · MTN MoMo & Orange Money' : 'Cameroun · MTN MoMo & Orange Money'}</span>
          </div>
        </div>
      </footer>

      {/* No-signup free lesson preview modal */}
      <VitrinePreviewModal
        lesson={previewLesson}
        isLoggedIn={Boolean(user)}
        onClose={() => setPreviewLesson(null)}
        onAction={(path) => {
          setPreviewLesson(null);
          onNavigate(path);
        }}
      />

      {/* Lightweight legal & privacy dialog */}
      {legalDialog && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLegalDialog(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] p-6 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-neutral-950 dark:text-white">
                {legalDialog === 'mentions'
                  ? lang === 'en'
                    ? 'Legal notice'
                    : 'Mentions légales'
                  : lang === 'en'
                    ? 'Privacy policy'
                    : 'Confidentialité'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalDialog(null)}
                aria-label={lang === 'en' ? 'Close' : 'Fermer'}
                className="text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {legalDialog === 'mentions'
                ? lang === 'en'
                  ? 'Savoir+ is an educational video platform designed for secondary school students in Cameroon (Francophone & Anglophone systems). Contact: support@savoirplus.cm.'
                  : 'Savoir+ est une plateforme éducative dédiée aux élèves du secondaire au Cameroun (systèmes francophone et anglophone). Contact : support@savoirplus.cm.'
                : lang === 'en'
                  ? 'Your account information, class selection, and lesson progress are used strictly to personalize your learning space. You may update your class or cancel anytime.'
                  : 'Les informations de ton compte, ta classe et ta progression servent uniquement à personnaliser ton espace de révision. Tu peux modifier ta classe ou résilier à tout moment.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

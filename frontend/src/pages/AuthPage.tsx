import { ArrowLeft } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { AuthLoginForm } from '../components/auth/AuthLoginForm.tsx';
import { AuthRegisterForm } from '../components/auth/AuthRegisterForm.tsx';
import { LanguageToggle } from '../components/shared/LanguageToggle.tsx';
import { ThemeToggle } from '../components/shared/ThemeToggle.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { getClassesForCycle, getCyclesForSystem, systemesEducatifs } from '../data/niveaux.ts';
import { backendUrl, isBackendConfigured, localLogin, localRegister } from '../services/localAuth.ts';
import type { UserPublic } from '../types.ts';

interface AuthPageProps {
  onNavigate: (path: string) => void;
}

type AuthTab = 'connexion' | 'inscription';

async function lireJsonBackend<T>(reponse: Response): Promise<T> {
  const texte = await reponse.text();
  try {
    return JSON.parse(texte) as T;
  } catch {
    throw new Error(`Réponse JSON invalide du serveur (HTTP ${reponse.status}).`);
  }
}

export function AuthPage({ onNavigate }: AuthPageProps) {
  const { setSession } = useAuth();
  const { t } = useLanguage();
  const [tab, setTab] = useState<AuthTab>('connexion');

  const [courriel, setCourriel] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [systemeId, setSystemeId] = useState('');
  const [cycleId, setCycleId] = useState('');
  const [classeId, setClasseId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableCycles = useMemo(() => getCyclesForSystem(systemeId), [systemeId]);
  const availableClasses = useMemo(() => getClassesForCycle(cycleId), [cycleId]);

  const handleSystemChange = (nextSystemeId: string) => {
    setSystemeId(nextSystemeId);
    setCycleId('');
    setClasseId('');
  };

  const handleCycleChange = (nextCycleId: string) => {
    setCycleId(nextCycleId);
    setClasseId('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (!isBackendConfigured()) {
        const result = localLogin(courriel, motDePasse);
        setSession(result.token, result.user);
        onNavigate(result.user.role === 'admin' ? '/admin' : '/app');
        return;
      }

      const res = await fetch(backendUrl('/api/auth/connexion'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courriel, motDePasse }),
      });
      const json = await lireJsonBackend<{ token?: string; user?: UserPublic; error?: string }>(res);
      if (!res.ok || !json.token || !json.user) {
        setError(json.error || t.auth.loginError);
        return;
      }
      setSession(json.token, json.user);
      onNavigate(json.user.role === 'admin' ? '/admin' : '/app');
    } catch (err) {
      const message = (err as Error).message;
      setError(isBackendConfigured()
        ? (message.startsWith('Réponse JSON invalide') ? message : t.auth.networkError)
        : message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (motDePasse.length < 8) {
      setError(t.auth.passwordMinError);
      return;
    }
    setSubmitting(true);
    try {
      if (!isBackendConfigured()) {
        const result = localRegister({ prenom, nom, courriel, motDePasse, classeId });
        setSession(result.token, result.user);
        onNavigate('/app');
        return;
      }

      const res = await fetch(backendUrl('/api/auth/inscription'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, prenom, courriel, motDePasse, classeId }),
      });
      const json = await lireJsonBackend<{ token?: string; user?: UserPublic; error?: string }>(res);
      if (!res.ok || !json.token || !json.user) {
        setError(json.error || t.auth.registerError);
        return;
      }
      setSession(json.token, json.user);
      onNavigate('/app');
    } catch (err) {
      const message = (err as Error).message;
      setError(isBackendConfigured()
        ? (message.startsWith('Réponse JSON invalide') ? message : t.auth.networkRegisterError)
        : message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setError(null);
  };

  const inputClass =
    'w-full rounded-xl border-0 bg-neutral-100 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-accent/35 transition-shadow';

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0E14] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl grid lg:grid-cols-12 items-stretch rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] overflow-hidden shadow-sm min-h-[560px]">
        {/* Full-bleed Visual Side on Desktop */}
        <div className="lg:col-span-6 relative hidden lg:block bg-white overflow-hidden">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_a5f43a0e517b3496_715406b5.jpeg"
            alt={t.auth.imageAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-left"
          />
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="relative z-10 m-5 inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-semibold text-neutral-800 backdrop-blur-sm hover:text-accent transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.common.backHome}</span>
          </button>
        </div>

        {/* Compact Borderless Form Side */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.common.backHome}</span>
              </button>
              <span className="font-display text-lg font-extrabold text-neutral-950 dark:text-white">
                Savoir<span className="text-accent">+</span>
              </span>
            </div>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-2">
              <LanguageToggle className="h-9 shadow-none" />
              <ThemeToggle className="h-9 w-9 shadow-none" />
            </div>
          </div>

          <div className="mx-auto w-full max-w-[340px] my-auto">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_a5f43a0e517b3496_715406b5.jpeg"
              alt={t.auth.imageAlt}
              referrerPolicy="no-referrer"
              className="lg:hidden mb-5 h-32 w-full rounded-xl object-cover object-center"
            />

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 dark:bg-[#0B0E14] p-1 mb-6">
              <button
                type="button"
                onClick={() => switchTab('connexion')}
                className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tab === 'connexion'
                    ? 'bg-white dark:bg-[#141923] text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => switchTab('inscription')}
                className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tab === 'inscription'
                    ? 'bg-white dark:bg-[#141923] text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {t.auth.registerTab}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {tab === 'connexion' && (
              <AuthLoginForm
                courriel={courriel}
                motDePasse={motDePasse}
                showPass={showPass}
                submitting={submitting}
                inputClass={inputClass}
                onChangeCourriel={setCourriel}
                onChangeMotDePasse={setMotDePasse}
                onToggleShowPass={() => setShowPass((p) => !p)}
                onSubmit={handleLogin}
              />
            )}

            {tab === 'inscription' && (
              <AuthRegisterForm
                prenom={prenom}
                nom={nom}
                courriel={courriel}
                motDePasse={motDePasse}
                showPass={showPass}
                systemeId={systemeId}
                cycleId={cycleId}
                classeId={classeId}
                systemes={systemesEducatifs}
                cycles={availableCycles}
                classes={availableClasses}
                submitting={submitting}
                inputClass={inputClass}
                onChangePrenom={setPrenom}
                onChangeNom={setNom}
                onChangeCourriel={setCourriel}
                onChangeMotDePasse={setMotDePasse}
                onChangeSystemeId={handleSystemChange}
                onChangeCycleId={handleCycleChange}
                onChangeClasseId={setClasseId}
                onSubmit={handleRegister}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

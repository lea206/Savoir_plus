import { Eye, EyeOff } from 'lucide-react';
import React from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';

interface AuthLoginFormProps {
  courriel: string;
  motDePasse: string;
  showPass: boolean;
  submitting: boolean;
  inputClass: string;
  onChangeCourriel: (val: string) => void;
  onChangeMotDePasse: (val: string) => void;
  onToggleShowPass: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function AuthLoginForm({
  courriel,
  motDePasse,
  showPass,
  submitting,
  inputClass,
  onChangeCourriel,
  onChangeMotDePasse,
  onToggleShowPass,
  onSubmit,
}: AuthLoginFormProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
        {t.auth.loginTitle}
      </h1>

      <form onSubmit={onSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
            {t.auth.emailLabel}
          </label>
          <input
            type="email"
            required
            value={courriel}
            onChange={(e) => onChangeCourriel(e.target.value)}
            placeholder={t.auth.emailPlaceholder}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
            {t.auth.passwordLabel}
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              value={motDePasse}
              onChange={(e) => onChangeMotDePasse(e.target.value)}
              placeholder={t.auth.passwordPlaceholder}
              className={`${inputClass} pr-10`}
            />
            <button
              type="button"
              onClick={onToggleShowPass}
              aria-label={t.auth.passwordToggleAria}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-sheen w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
        >
          {submitting ? t.auth.submittingLogin : t.auth.submitLogin}
        </button>
      </form>
    </div>
  );
}

import React from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { Classe, Cycle, SystemeEducatif } from '../../types.ts';

interface AuthRegisterFormProps {
  prenom: string;
  nom: string;
  courriel: string;
  motDePasse: string;
  showPass: boolean;
  systemeId: string;
  cycleId: string;
  classeId: string;
  systemes: SystemeEducatif[];
  cycles: Cycle[];
  classes: Classe[];
  submitting: boolean;
  inputClass: string;
  onChangePrenom: (val: string) => void;
  onChangeNom: (val: string) => void;
  onChangeCourriel: (val: string) => void;
  onChangeMotDePasse: (val: string) => void;
  onChangeSystemeId: (val: string) => void;
  onChangeCycleId: (val: string) => void;
  onChangeClasseId: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function AuthRegisterForm({
  prenom,
  nom,
  courriel,
  motDePasse,
  showPass,
  systemeId,
  cycleId,
  classeId,
  systemes,
  cycles,
  classes,
  submitting,
  inputClass,
  onChangePrenom,
  onChangeNom,
  onChangeCourriel,
  onChangeMotDePasse,
  onChangeSystemeId,
  onChangeCycleId,
  onChangeClasseId,
  onSubmit,
}: AuthRegisterFormProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-neutral-950 dark:text-white">
        {t.auth.registerTitle}
      </h1>

      <form onSubmit={onSubmit} className="space-y-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
              {t.auth.firstName}
            </label>
            <input
              type="text"
              required
              value={prenom}
              onChange={(e) => onChangePrenom(e.target.value)}
              placeholder={t.auth.firstNamePlaceholder}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
              {t.auth.lastName}
            </label>
            <input
              type="text"
              required
              value={nom}
              onChange={(e) => onChangeNom(e.target.value)}
              placeholder={t.auth.lastNamePlaceholder}
              className={inputClass}
            />
          </div>
        </div>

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
            {t.auth.systemLabel}
          </label>
          <select
            value={systemeId}
            onChange={(e) => onChangeSystemeId(e.target.value)}
            className={inputClass}
          >
            <option value="" disabled>
              {t.auth.selectSystemPlaceholder}
            </option>
            {systemes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
              {t.auth.cycleLabel}
            </label>
            <select
              value={cycleId}
              disabled={!systemeId}
              onChange={(e) => onChangeCycleId(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                {t.auth.selectCyclePlaceholder}
              </option>
              {cycles.map((cy) => (
                <option key={cy.id} value={cy.id}>
                  {cy.nom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
              {t.auth.classLabel}
            </label>
            <select
              value={classeId}
              disabled={!cycleId}
              onChange={(e) => onChangeClasseId(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                {t.auth.selectClassPlaceholder}
              </option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
            {t.auth.passwordLabel}
          </label>
          <input
            type={showPass ? 'text' : 'password'}
            required
            minLength={8}
            value={motDePasse}
            onChange={(e) => onChangeMotDePasse(e.target.value)}
            placeholder={t.auth.passwordMinPlaceholder}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-sheen w-full rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
        >
          {submitting ? t.auth.submittingRegister : t.auth.submitRegister}
        </button>
      </form>
    </div>
  );
}

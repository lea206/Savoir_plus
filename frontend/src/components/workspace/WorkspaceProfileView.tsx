import { CheckCircle2, CreditCard, Sparkles, User } from 'lucide-react';
import React, { useMemo } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { Abonnement, FormuleAbonnement, Paiement, TaxonomyBundle } from '../../types.ts';

interface WorkspaceProfileViewProps {
  taxonomy: TaxonomyBundle;
  profPrenom: string;
  profNom: string;
  profSystemeId: string;
  profCycleId: string;
  profClasseId: string;
  profPass: string;
  profFeedback: string | null;
  profError: string | null;
  onChangePrenom: (val: string) => void;
  onChangeNom: (val: string) => void;
  onChangeSystemeId: (val: string) => void;
  onChangeCycleId: (val: string) => void;
  onChangeClasseId: (val: string) => void;
  onChangePass: (val: string) => void;
  onSaveProfile: (e: React.FormEvent) => void;
  hasSub: boolean;
  formules: FormuleAbonnement[];
  abonnements: Abonnement[];
  paiements: Paiement[];
  selectedFormuleId: string;
  momoPhone: string;
  momoOp: 'MTN MoMo' | 'Orange Money';
  subFeedback: string | null;
  subError: string | null;
  submittingMomo: boolean;
  onSelectFormule: (id: string) => void;
  onChangeMomoOp: (op: 'MTN MoMo' | 'Orange Money') => void;
  onChangeMomoPhone: (phone: string) => void;
  onSubscribe: (e: React.FormEvent) => void;
  onSubAction: (subId: string, action: 'resilier' | 'reactiver') => void;
}

export function WorkspaceProfileView({
  taxonomy,
  profPrenom,
  profNom,
  profSystemeId,
  profCycleId,
  profClasseId,
  profPass,
  profFeedback,
  profError,
  onChangePrenom,
  onChangeNom,
  onChangeSystemeId,
  onChangeCycleId,
  onChangeClasseId,
  onChangePass,
  onSaveProfile,
  hasSub,
  formules,
  abonnements,
  paiements,
  selectedFormuleId,
  momoPhone,
  momoOp,
  subFeedback,
  subError,
  submittingMomo,
  onSelectFormule,
  onChangeMomoOp,
  onChangeMomoPhone,
  onSubscribe,
  onSubAction,
}: WorkspaceProfileViewProps) {
  const { lang, t } = useLanguage();

  const availableCycles = useMemo(
    () => taxonomy.cycles.filter((c) => c.systemeId === profSystemeId),
    [taxonomy.cycles, profSystemeId]
  );

  const availableClasses = useMemo(
    () => taxonomy.classes.filter((c) => c.cycleId === profCycleId),
    [taxonomy.classes, profCycleId]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Account Profile Form (adapts whole app on save) */}
      <div className="lg:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <User className="h-5 w-5 text-accent" />
          <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
            {t.workspace.profileInfoTitle}
          </h2>
        </div>

        {profFeedback && (
          <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {profFeedback}
          </p>
        )}
        {profError && (
          <p className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
            {profError}
          </p>
        )}

        <form onSubmit={onSaveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {t.auth.firstName}
              </label>
              <input
                type="text"
                required
                value={profPrenom}
                onChange={(e) => onChangePrenom(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {t.auth.lastName}
              </label>
              <input
                type="text"
                required
                value={profNom}
                onChange={(e) => onChangeNom(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              {t.workspace.currentSystemLabel}
            </label>
            <select
              value={profSystemeId}
              onChange={(e) => onChangeSystemeId(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm focus:border-accent focus:outline-none"
            >
              {taxonomy.systemes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {t.workspace.currentCycleLabel}
              </label>
              <select
                value={profCycleId}
                onChange={(e) => onChangeCycleId(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                {availableCycles.map((cy) => (
                  <option key={cy.id} value={cy.id}>
                    {cy.nom}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {t.workspace.currentClassLabel}
              </label>
              <select
                value={profClasseId}
                onChange={(e) => onChangeClasseId(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                {availableClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              {t.workspace.newPasswordLabel}
            </label>
            <input
              type="password"
              minLength={8}
              value={profPass}
              onChange={(e) => onChangePass(e.target.value)}
              placeholder={t.workspace.newPasswordPlaceholder}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="btn-sheen rounded-xl bg-neutral-950 dark:bg-white px-5 py-2.5 text-sm font-semibold text-white dark:text-neutral-950 hover:opacity-90 cursor-pointer"
          >
            {t.workspace.saveProfileBtn}
          </button>
        </form>
      </div>

      {/* Simulated Mobile Money Subscription */}
      <div className="lg:col-span-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CreditCard className="h-5 w-5 text-accent" />
            <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
              {t.workspace.momoTitle}
            </h2>
          </div>
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${
              hasSub ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-500'
            }`}
          >
            {hasSub ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>{hasSub ? t.common.active : t.common.free}</span>
          </span>
        </div>

        {subFeedback && (
          <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {subFeedback}
          </p>
        )}
        {subError && (
          <p className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300">
            {subError}
          </p>
        )}

        <form onSubmit={onSubscribe} className="space-y-4">
          <div className="grid gap-2.5">
            {formules.map((f) => (
              <label
                key={f.id}
                className={`flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-colors ${
                  selectedFormuleId === f.id
                    ? 'border-accent bg-accent/5'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="formule"
                    value={f.id}
                    checked={selectedFormuleId === f.id}
                    onChange={() => onSelectFormule(f.id)}
                    className="accent-accent"
                  />
                  <div>
                    <p className="text-sm font-bold text-neutral-950 dark:text-white">{f.nom}</p>
                    <p className="text-xs text-neutral-500">
                      {f.dureeJours} {t.workspace.daysUnit}
                    </p>
                  </div>
                </div>
                <span className="font-mono-num text-sm font-bold text-neutral-950 dark:text-white">
                  {f.montant.toLocaleString('fr-FR')} FCFA
                </span>
              </label>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {t.workspace.momoOperator}
              </label>
              <select
                value={momoOp}
                onChange={(e) => onChangeMomoOp(e.target.value as 'MTN MoMo' | 'Orange Money')}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="MTN MoMo">MTN MoMo</option>
                <option value="Orange Money">Orange Money</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                {t.workspace.momoPhoneLabel}
              </label>
              <input
                type="tel"
                required
                value={momoPhone}
                onChange={(e) => onChangeMomoPhone(e.target.value)}
                placeholder="677123456"
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#0B0E14] px-3 py-2 text-sm font-mono-num focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingMomo}
            className="w-full rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {submittingMomo ? t.workspace.momoSubmitting : t.workspace.momoSubmit}
          </button>
        </form>

        {abonnements.length > 0 && (
          <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-neutral-500">{t.workspace.subHistory}</h3>
            {abonnements.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 dark:border-neutral-800 px-3 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-neutral-950 dark:text-white">
                    {sub.formuleNom} · {sub.statut}
                  </p>
                  <p className="text-neutral-500 font-mono-num">
                    {t.workspace.subEnd}{' '}
                    {new Date(sub.dateFin).toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR')}
                  </p>
                </div>
                {sub.statut === 'actif' ? (
                  <button
                    type="button"
                    onClick={() => onSubAction(sub.id, 'resilier')}
                    className="font-semibold text-neutral-600 dark:text-neutral-300 hover:text-accent cursor-pointer"
                  >
                    {t.workspace.subCancel}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSubAction(sub.id, 'reactiver')}
                    className="font-semibold text-accent cursor-pointer"
                  >
                    {t.workspace.subReactivate}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {paiements.length > 0 && (
          <div className="space-y-1.5 text-xs text-neutral-500">
            <p className="font-semibold">{t.workspace.recentTransactions}</p>
            {paiements.slice(0, 3).map((p) => (
              <div key={p.id} className="flex justify-between font-mono-num">
                <span>
                  {p.operateur} · {p.reference}
                </span>
                <span>
                  {p.montant} FCFA ({p.statut})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

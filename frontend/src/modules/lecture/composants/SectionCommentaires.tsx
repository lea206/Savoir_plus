import { useState, type FormEvent } from 'react';
import { Flag, MessageSquare, Send, Trash2 } from 'lucide-react';
import type { Commentaire } from '../types';
import { formaterDateFr, initiales } from '../formatage';

interface SectionCommentairesProps {
  commentaires: Commentaire[];
  onAjouter: (texte: string) => Promise<void>;
  onSupprimer: (commentaireId: number) => Promise<void>;
  onSignaler: (commentaireId: number, motif: string) => Promise<void>;
  enChargement?: boolean;
}

const LIMITE_CARACTERES = 500;
const MOTIFS_SIGNALEMENT = [
  ['SPAM', 'Spam ou publicité'],
  ['PROPOS_DEPLACES', 'Propos déplacés'],
  ['LIEN_EXTERNE', 'Lien externe suspect'],
  ['ERREUR_SIGNALEE', 'Erreur signalée dans la réponse'],
];

export default function SectionCommentaires({
  commentaires,
  onAjouter,
  onSupprimer,
  onSignaler,
  enChargement = false,
}: SectionCommentairesProps) {
  const [texte, setTexte] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [commentaireASignaler, setCommentaireASignaler] = useState<number | null>(null);
  const [motifSelectionne, setMotifSelectionne] = useState(MOTIFS_SIGNALEMENT[0][0]);
  const [messageSignalement, setMessageSignalement] = useState<string | null>(null);

  const restants = LIMITE_CARACTERES - texte.length;

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    const nettoye = texte.trim();
    if (!nettoye) {
      setErreur('Écris un commentaire avant d’envoyer.');
      return;
    }
    if (nettoye.length > LIMITE_CARACTERES) {
      setErreur(`Maximum ${LIMITE_CARACTERES} caractères.`);
      return;
    }

    setErreur(null);
    setEnvoiEnCours(true);
    try {
      await onAjouter(nettoye);
      setTexte('');
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Impossible de publier le commentaire.');
    } finally {
      setEnvoiEnCours(false);
    }
  };

  const confirmerSignalement = async (commentaireId: number) => {
    setErreur(null);
    setMessageSignalement(null);
    try {
      await onSignaler(commentaireId, motifSelectionne);
      setCommentaireASignaler(null);
      setMessageSignalement('Commentaire signalé. Merci, l’administrateur va le vérifier.');
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Impossible de signaler ce commentaire.');
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={soumettre} className="space-y-2.5">
        <label htmlFor="champ-commentaire" className="sr-only">
          Ajouter un commentaire
        </label>
        <textarea
          id="champ-commentaire"
          rows={3}
          maxLength={LIMITE_CARACTERES}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="Pose une question ou partage une astuce sur cette leçon…"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        />
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span
            className={`text-xs tabular-nums ${
              restants < 40 ? 'text-amber-600 font-semibold' : 'text-slate-500'
            }`}
          >
            {texte.length} / {LIMITE_CARACTERES} caractères
          </span>
          <button
            type="submit"
            disabled={envoiEnCours || !texte.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2 transition-colors"
          >
            <Send className="w-4 h-4" />
            {envoiEnCours ? 'Envoi…' : 'Publier'}
          </button>
        </div>
      </form>

      {erreur && (
        <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {erreur}
        </p>
      )}
      {messageSignalement && (
        <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
          {messageSignalement}
        </p>
      )}

      {enChargement ? (
        <p className="text-sm text-slate-500 py-4 text-center">Chargement des commentaires…</p>
      ) : commentaires.length === 0 ? (
        <div className="py-8 text-center text-slate-500 space-y-1.5">
          <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
          <p className="text-sm font-medium text-slate-700">Aucun commentaire pour le moment</p>
          <p className="text-xs">Sois le premier à poser une question sur cette leçon.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {commentaires.map((c) => {
            const nomAffiche = c.auteurNom || (c.estAuteur ? 'Moi' : `Élève #${c.utilisateurId}`);
            return (
              <li
                key={c.id}
                className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-blue-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {initiales(nomAffiche)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {nomAffiche}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formaterDateFr(c.dateCommentaire)}
                        {c.statut === 'EN_ATTENTE' && ' · En attente de validation'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {c.estAuteur ? (
                      <button
                        type="button"
                        onClick={() => onSupprimer(c.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                        title="Supprimer mon commentaire"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Supprimer</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setCommentaireASignaler(commentaireASignaler === c.id ? null : c.id)
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                        title="Signaler ce commentaire"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Signaler</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                  {c.texte}
                </p>

                {commentaireASignaler === c.id && (
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <select
                      value={motifSelectionne}
                      onChange={(e) => setMotifSelectionne(e.target.value)}
                      className="text-xs rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800"
                    >
                      {MOTIFS_SIGNALEMENT.map(([code, libelle]) => (
                        <option key={code} value={code}>
                          {libelle}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => confirmerSignalement(c.id)}
                      className="text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 transition-colors"
                    >
                      Confirmer
                    </button>
                    <button
                      type="button"
                      onClick={() => setCommentaireASignaler(null)}
                      className="text-xs font-medium text-slate-500 hover:text-slate-700 px-2 py-1.5"
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

import { Send, Trash2 } from 'lucide-react';
import React from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';
import type { Commentaire } from '../../types.ts';

interface LessonCommentsProps {
  commentaires: Commentaire[];
  commentText: string;
  commentError: string | null;
  currentUserId?: string;
  onChangeCommentText: (val: string) => void;
  onAddComment: (e: React.FormEvent) => void;
  onDeleteComment: (commentId: string) => void;
}

export function LessonComments({
  commentaires,
  commentText,
  commentError,
  currentUserId,
  onChangeCommentText,
  onAddComment,
  onDeleteComment,
}: LessonCommentsProps) {
  const { lang, t } = useLanguage();

  return (
    <section className="space-y-5">
      <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-white">
        {t.player.commentsCount.replace('{count}', String(commentaires.length))}
      </h2>

      <form onSubmit={onAddComment} className="space-y-2.5">
        <div className="flex gap-2">
          <input
            type="text"
            maxLength={500}
            value={commentText}
            onChange={(e) => onChangeCommentText(e.target.value)}
            placeholder={t.player.commentPlaceholder}
            className="flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111111] px-3.5 py-2.5 text-sm text-neutral-950 dark:text-white focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{t.player.publish}</span>
          </button>
        </div>
        <div className="flex items-center justify-between text-xs text-neutral-500">
          {commentError ? (
            <span className="text-red-500">{commentError}</span>
          ) : (
            <span>{t.player.commentHint}</span>
          )}
          <span className="font-mono-num">{commentText.length}/500</span>
        </div>
      </form>

      <div className="divide-y divide-neutral-200 dark:divide-neutral-800/80">
        {commentaires.length === 0 ? (
          <p className="text-sm text-neutral-500 py-2">{t.player.noComments}</p>
        ) : (
          commentaires.map((c) => {
            const initial = (c.userNom || 'E').trim().charAt(0).toUpperCase();
            return (
              <div key={c.id} className="py-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-200/80 dark:bg-neutral-800 text-xs font-bold text-neutral-800 dark:text-neutral-200"
                  >
                    {initial}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold text-neutral-950 dark:text-white">
                      {c.userNom}{' '}
                      <span className="font-normal text-neutral-500">
                        · {new Date(c.date).toLocaleDateString(lang === 'en' ? 'en-US' : 'fr-FR')}
                      </span>
                    </p>
                    <p className="text-sm text-neutral-700 dark:text-neutral-300">{c.texte}</p>
                  </div>
                </div>
                {c.userId === currentUserId && (
                  <button
                    type="button"
                    onClick={() => onDeleteComment(c.id)}
                    aria-label={t.player.deleteCommentAria}
                    className="text-neutral-400 hover:text-red-500 cursor-pointer shrink-0 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

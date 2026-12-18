import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.tsx';

interface NotFoundViewProps {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  onAction: () => void;
}

export function NotFoundView({
  title,
  subtitle,
  ctaLabel,
  onAction,
}: NotFoundViewProps) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-8 py-10">
      <div className="overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] shadow-sm">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#FAF6F0]">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_c8c6da7acbf09bca_fe2cc20b.jpeg"
            alt={t.notFound.imageAlt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-mono-num text-xs font-bold uppercase tracking-wider text-accent">
              {t.notFound.code}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 dark:text-white">
              {title || t.notFound.title}
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              {subtitle || t.notFound.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onAction}
            className="btn-sheen inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-hover whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{ctaLabel || t.notFound.backHome}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

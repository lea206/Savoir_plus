import { CreditCard, GraduationCap, MessageSquare, PlaySquare } from 'lucide-react';
import { AdminLayout } from '../components/admin/AdminLayout.tsx';
import { getAdminStore } from '../data/adminStore.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps) {
  const { t } = useLanguage();
  const data = getAdminStore();
  const publishedLessons = data.lessons.filter((lesson) => lesson.statut === 'publiee').length;
  const topLessons = [...data.lessons].sort((a, b) => b.nombreVues - a.nombreVues).slice(0, 5);
  const activeSubscriptions = data.subscriptions.filter((subscription) => subscription.statut === 'actif').length;
  const reportedComments = data.comments.filter((comment) => !comment.masque).length;

  const cards = [
    { label: t.admin.registeredStudents, value: data.students.length, icon: GraduationCap, change: '+64 ce mois' },
    { label: t.admin.publishedLessons, value: publishedLessons, icon: PlaySquare, change: '+9 cette semaine' },
    { label: t.admin.activeSubscriptions, value: activeSubscriptions, icon: CreditCard, change: '+12 %' },
    { label: t.admin.reportedComments, value: reportedComments, icon: MessageSquare, change: t.admin.toTreat, danger: true },
  ];

  return (
    <AdminLayout title={t.admin.dashboardTitle} onNavigate={onNavigate}>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">{card.label}</p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent"><Icon className="h-4 w-4" /></div>
              </div>
              <p className="mt-3 font-display text-2xl sm:text-3xl font-extrabold">{card.value}</p>
              {card.change && (
                <p className={`mt-1 text-xs ${card.danger ? 'text-red-500' : 'text-green-500'}`}>
                  {card.change}
                </p>
              )}
            </article>
          );
        })}
      </section>

      <section className="mt-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] overflow-hidden">
        <div className="border-b border-neutral-200 dark:border-neutral-800 px-4 py-4 sm:px-5">
          <h2 className="font-display text-base font-bold">{t.admin.topLessons}</h2>
        </div>
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {topLessons.map((lesson, index) => (
            <div key={lesson.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs font-bold">{index + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{lesson.titre}</p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{lesson.classe} · {lesson.auteur}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold">{lesson.nombreVues}</p>
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400">{t.admin.views}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 sm:p-5">
        <h2 className="font-display text-base font-bold">{t.admin.weeklyViews}</h2>
        <div className="mt-5 flex h-40 items-end gap-2 sm:gap-4">
          {[44, 58, 49, 68, 53, 82, 61].map((height, index) => (
            <div key={index} className="flex flex-1 flex-col items-center justify-end gap-2">
              <div className={`w-full max-w-10 rounded-t-lg ${index === 5 ? 'bg-accent' : 'bg-accent/20 dark:bg-accent/25'}`} style={{ height: `${height}%` }} />
              <span className="text-xs text-neutral-500 dark:text-neutral-400">{['L', 'M', 'M', 'J', 'V', 'S', 'D'][index]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141923] p-4 sm:p-5">
        <h2 className="font-display text-base font-bold">{t.admin.recentActivity}</h2>
        <div className="mt-4 space-y-3">
          <div className="flex items-start gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent"><PlaySquare className="h-4 w-4" /></div><p className="min-w-0 flex-1 text-sm"><strong>{t.admin.lessonPublished}</strong><span className="ml-2 text-xs text-neutral-500 dark:text-neutral-400">2 h</span></p></div>
          <div className="flex items-start gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600"><MessageSquare className="h-4 w-4" /></div><p className="min-w-0 flex-1 text-sm"><strong>{t.admin.commentsReported}</strong><span className="ml-2 text-xs text-neutral-500 dark:text-neutral-400">5 h</span></p></div>
          <div className="flex items-start gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600"><CreditCard className="h-4 w-4" /></div><p className="min-w-0 flex-1 text-sm"><strong>{t.admin.subscriptionCreated}</strong><span className="ml-2 text-xs text-neutral-500 dark:text-neutral-400">hier</span></p></div>
        </div>
      </section>
    </AdminLayout>
  );
}

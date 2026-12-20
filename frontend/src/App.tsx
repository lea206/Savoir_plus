import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { StudentSection } from './components/workspace/types.ts';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { LanguageProvider } from './context/LanguageContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { VitrinePage } from './pages/VitrinePage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AdminSubscriptionsPage } from './pages/AdminSubscriptionsPage.tsx';
import { AdminLessonsPage } from './pages/AdminLessonsPage.tsx';
import { AdminUsersPage } from './pages/AdminUsersPage.tsx';
import { AdminTaxonomyPage } from './pages/AdminTaxonomyPage.tsx';
import { AdminCommentsPage } from './pages/AdminCommentsPage.tsx';

// Code-split secondary routes so the landing page loads instantaneously
const AuthPage = lazy(() =>
  import('./pages/AuthPage.tsx').then((m) => ({ default: m.AuthPage }))
);
const StudentWorkspacePage = lazy(() =>
  import('./pages/StudentWorkspacePage.tsx').then((m) => ({ default: m.StudentWorkspacePage }))
);
const LessonPlayerPage = lazy(() =>
  import('./pages/LessonPlayerPage.tsx').then((m) => ({ default: m.LessonPlayerPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.tsx').then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] flex items-center justify-center">
      <div className="h-8 w-8 rounded-full border-2 border-neutral-300 dark:border-neutral-700 border-t-accent animate-spin" />
    </div>
  );
}

function RouterView() {
  const { user, token } = useAuth();
  const [path, setPath] = useState<string>(() => window.location.pathname || '/');

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const cleanPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;

  useEffect(() => {
    if (!user) return;

    if (user.role === 'admin') {
      if (cleanPath === '/connexion' || cleanPath.startsWith('/app')) {
        navigate('/admin');
      }
      return;
    }

    if (user.role === 'eleve' && cleanPath.startsWith('/admin')) {
      navigate('/app');
    }
  }, [cleanPath, navigate, user]);

  if (cleanPath === '/') {
    return <VitrinePage onNavigate={navigate} />;
  }

  if (cleanPath === '/connexion') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <AuthPage onNavigate={navigate} />
      </Suspense>
    );
  }

  if (cleanPath.startsWith('/admin')) {
    if (!user || !token) return <AuthPage onNavigate={navigate} />;
    if (user.role === 'eleve') return null;
    if (cleanPath === '/admin') return <AdminDashboardPage onNavigate={navigate} />;
    if (cleanPath === '/admin/abonnements') return <AdminSubscriptionsPage onNavigate={navigate} />;
    if (cleanPath === '/admin/lecons') return <AdminLessonsPage onNavigate={navigate} />;
    if (cleanPath === '/admin/utilisateurs') return <AdminUsersPage onNavigate={navigate} />;
    if (cleanPath === '/admin/taxonomie') return <AdminTaxonomyPage onNavigate={navigate} />;
    if (cleanPath === '/admin/commentaires') return <AdminCommentsPage onNavigate={navigate} />;
  }

  const workspaceRoutes: Record<string, StudentSection> = {
    '/app': 'accueil',
    '/app/catalogue': 'catalogue',
    '/app/annales': 'annales',
    '/app/plus-tard': 'plus-tard',
    '/app/progression': 'progression',
    '/app/profil': 'profil',
  };

  if (cleanPath in workspaceRoutes) {
    return (
      <Suspense fallback={<RouteFallback />}>
        {!user || !token ? (
          <AuthPage onNavigate={navigate} />
        ) : (
          <StudentWorkspacePage section={workspaceRoutes[cleanPath]} onNavigate={navigate} />
        )}
      </Suspense>
    );
  }

  if (cleanPath.startsWith('/app/lecon/')) {
    const rest = cleanPath.slice('/app/lecon/'.length);
    if (rest && !rest.includes('/')) {
      return (
        <Suspense fallback={<RouteFallback />}>
          {!user || !token ? (
            <AuthPage onNavigate={navigate} />
          ) : (
            <LessonPlayerPage lessonId={rest} onNavigate={navigate} />
          )}
        </Suspense>
      );
    }
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <NotFoundPage onNavigate={navigate} />
    </Suspense>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <RouterView />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

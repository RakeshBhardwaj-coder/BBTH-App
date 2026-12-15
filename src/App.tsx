/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { PublicWebsite } from './components/PublicWebsite';

const OwnerDashboard = lazy(() =>
  import('./components/OwnerDashboard').then((m) => ({ default: m.OwnerDashboard }))
);
import {
  DEFAULT_COURSES,
  DEFAULT_PC_SERVICES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from './data/defaultSiteData';
import { auth } from './firebase';
import { checkIsOwnerUser, fetchPublicSiteData } from './services/siteService';
import type { CourseItem, PcServiceItem, ProjectItem, SiteSettings } from './types/site';

function AppShell() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [pcServices, setPcServices] = useState<PcServiceItem[]>(DEFAULT_PC_SERVICES);
  const [loadedFromFirestore, setLoadedFromFirestore] = useState(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'public' | 'dashboard'>('public');

  useEffect(() => {
    let active = true;
    fetchPublicSiteData().then((bundle) => {
      if (!active) return;
      setSettings(bundle.settings);
      setCourses(bundle.courses);
      setProjects(bundle.projects);
      setPcServices(bundle.pcServices);
      setLoadedFromFirestore(bundle.loadedFromFirestore);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const ownerStatus = await checkIsOwnerUser(user);
        setIsOwner(ownerStatus);
        if (!ownerStatus) {
          setViewMode('public');
        }
      } else {
        setIsOwner(false);
        setViewMode('public');
      }
      setAuthChecked(true);
    });
    return unsubscribe;
  }, []);

  const handleOpenPortal = () => {
    if (currentUser && isOwner) {
      setViewMode('dashboard');
    } else {
      setAuthModalOpen(true);
    }
  };

  if (viewMode === 'dashboard' && currentUser && isOwner) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-medium text-slate-600">
            Loading Owner Dashboard...
          </div>
        }
      >
        <OwnerDashboard
          ownerUser={currentUser}
          settings={settings}
          courses={courses}
          projects={projects}
          pcServices={pcServices}
          loadedFromFirestore={loadedFromFirestore}
          onUpdateSettings={setSettings}
          onUpdateCourses={setCourses}
          onUpdateProjects={setProjects}
          onUpdatePcServices={setPcServices}
          onMarkSynced={() => setLoadedFromFirestore(true)}
          onExitDashboard={() => setViewMode('public')}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        brandName={settings.brandName}
        gamezoneUrl={settings.gamezoneUrl}
        isOwnerSignedIn={Boolean(currentUser && isOwner)}
        onOpenPortal={handleOpenPortal}
      />

      <PublicWebsite
        settings={settings}
        courses={courses}
        projects={projects}
        pcServices={pcServices}
        onOpenPortal={handleOpenPortal}
        isOwnerSignedIn={Boolean(currentUser && isOwner)}
      />

      <OwnerAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        isOwner={isOwner}
        authChecked={authChecked}
        onEnterDashboard={() => {
          setAuthModalOpen(false);
          setViewMode('dashboard');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}

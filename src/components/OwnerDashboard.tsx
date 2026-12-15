import { useEffect, useState, type FormEvent } from 'react';
import { signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Cpu,
  Database,
  FolderGit2,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { auth, FIREBASE_PROJECT_ID } from '../firebase';
import {
  deleteCourse,
  deleteInquiry,
  deletePcService,
  deleteProject,
  fetchInquiries,
  saveCourse,
  savePcService,
  saveProject,
  saveSiteSettings,
  seedAllDefaultsToFirestore,
  updateInquiryStatus,
} from '../services/siteService';
import {
  FIELD_LIMITS,
  type CourseCategory,
  type CourseItem,
  type ImageAssetKey,
  type InquiryItem,
  type InquiryStatus,
  type PcServiceCategory,
  type PcServiceItem,
  type ProjectCategory,
  type ProjectItem,
  type SiteSettings,
} from '../types/site';

type DashboardTab =
  | 'overview'
  | 'branding'
  | 'contact'
  | 'courses'
  | 'projects'
  | 'pc'
  | 'inquiries';

interface OwnerDashboardProps {
  ownerUser: User;
  settings: SiteSettings;
  courses: CourseItem[];
  projects: ProjectItem[];
  pcServices: PcServiceItem[];
  loadedFromFirestore: boolean;
  onUpdateSettings: (next: SiteSettings) => void;
  onUpdateCourses: (next: CourseItem[]) => void;
  onUpdateProjects: (next: ProjectItem[]) => void;
  onUpdatePcServices: (next: PcServiceItem[]) => void;
  onMarkSynced: () => void;
  onExitDashboard: () => void;
}

export function OwnerDashboard({
  ownerUser,
  settings,
  courses,
  projects,
  pcServices,
  loadedFromFirestore,
  onUpdateSettings,
  onUpdateCourses,
  onUpdateProjects,
  onUpdatePcServices,
  onMarkSynced,
  onExitDashboard,
}: OwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Local editable drafts
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryFilter, setInquiryFilter] = useState<'All' | InquiryStatus>('All');

  // Course editor state
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [syllabusText, setSyllabusText] = useState('');

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);

  // PC service editor state
  const [editingPc, setEditingPc] = useState<PcServiceItem | null>(null);
  const [deliverablesText, setDeliverablesText] = useState('');

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
  };

  const loadInquiries = async () => {
    setInquiriesLoading(true);
    try {
      const list = await fetchInquiries();
      setInquiries(list);
    } catch (err) {
      showNotice(
        'err',
        err instanceof Error
          ? 'Could not load inquiries. Ensure firestore.rules are deployed to bbthdabhra.'
          : 'Failed to load inquiries.'
      );
    } finally {
      setInquiriesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'inquiries' || activeTab === 'overview') {
      loadInquiries();
    }
  }, [activeTab]);

  const handleSeedAll = async () => {
    setSaving(true);
    try {
      await seedAllDefaultsToFirestore({
        settings: draftSettings,
        courses,
        projects,
        pcServices,
      });
      onMarkSynced();
      showNotice('ok', 'All site settings, courses, projects, and PC services published to Firestore.');
    } catch (err) {
      showNotice(
        'err',
        err instanceof Error
          ? `Firestore write blocked (${err.message}). Make sure Firestore Database is created and firestore.rules are published on bbthdabhra.`
          : 'Failed to seed Firestore.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettingsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(draftSettings);
      onUpdateSettings(draftSettings);
      onMarkSynced();
      showNotice('ok', 'Website content and links updated live on Firebase.');
    } catch (err) {
      showNotice(
        'err',
        err instanceof Error ? err.message : 'Failed to save settings to Firestore.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Course CRUD handlers
  const openNewCourse = () => {
    setEditingCourse({
      id: `course-${Date.now()}`,
      title: '',
      category: 'App Dev',
      duration: '10 Weeks',
      level: 'Beginner to Intermediate',
      mode: 'Offline in Dabhra',
      summary: '',
      tools: '',
      syllabus: [],
      featured: false,
      sortOrder: courses.length + 1,
    });
    setSyllabusText('');
  };

  const openEditCourse = (c: CourseItem) => {
    setEditingCourse({ ...c });
    setSyllabusText(c.syllabus.join('\n'));
  };

  const handleSaveCourseSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setSaving(true);
    const prepared: CourseItem = {
      ...editingCourse,
      syllabus: syllabusText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 8),
    };
    try {
      const savedId = await saveCourse(prepared);
      const finalCourse = { ...prepared, id: savedId };
      const exists = courses.some((c) => c.id === savedId || c.id === editingCourse.id);
      const next = exists
        ? courses.map((c) =>
            c.id === editingCourse.id || c.id === savedId ? finalCourse : c
          )
        : [...courses, finalCourse];
      next.sort((a, b) => a.sortOrder - b.sortOrder);
      onUpdateCourses(next);
      setEditingCourse(null);
      showNotice('ok', `Saved course "${finalCourse.title}".`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to save course.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    setSaving(true);
    try {
      await deleteCourse(id);
      onUpdateCourses(courses.filter((c) => c.id !== id));
      showNotice('ok', 'Course removed from Firestore.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to delete course.');
    } finally {
      setSaving(false);
    }
  };

  // Project CRUD handlers
  const openNewProject = () => {
    setEditingProject({
      id: `project-${Date.now()}`,
      title: '',
      category: 'Game',
      summary: '',
      outcomeMetric: '',
      techStack: '',
      liveUrl: '',
      sourceUrl: '',
      imageKey: 'coding',
      featured: false,
      sortOrder: projects.length + 1,
    });
  };

  const handleSaveProjectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setSaving(true);
    try {
      const savedId = await saveProject(editingProject);
      const finalProject = { ...editingProject, id: savedId };
      const exists = projects.some((p) => p.id === savedId || p.id === editingProject.id);
      const next = exists
        ? projects.map((p) =>
            p.id === editingProject.id || p.id === savedId ? finalProject : p
          )
        : [...projects, finalProject];
      next.sort((a, b) => a.sortOrder - b.sortOrder);
      onUpdateProjects(next);
      setEditingProject(null);
      showNotice('ok', `Saved project "${finalProject.title}".`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setSaving(true);
    try {
      await deleteProject(id);
      onUpdateProjects(projects.filter((p) => p.id !== id));
      showNotice('ok', 'Project deleted from Firestore.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setSaving(false);
    }
  };

  // PC Services CRUD handlers
  const openNewPc = () => {
    setEditingPc({
      id: `pc-${Date.now()}`,
      title: '',
      category: 'Custom Build',
      priceLabel: 'Custom Quote',
      summary: '',
      deliverables: [],
      turnaround: '24 Hours',
      sortOrder: pcServices.length + 1,
    });
    setDeliverablesText('');
  };

  const openEditPc = (s: PcServiceItem) => {
    setEditingPc({ ...s });
    setDeliverablesText(s.deliverables.join('\n'));
  };

  const handleSavePcSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPc) return;
    setSaving(true);
    const prepared: PcServiceItem = {
      ...editingPc,
      deliverables: deliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 6),
    };
    try {
      const savedId = await savePcService(prepared);
      const finalItem = { ...prepared, id: savedId };
      const exists = pcServices.some((s) => s.id === savedId || s.id === editingPc.id);
      const next = exists
        ? pcServices.map((s) =>
            s.id === editingPc.id || s.id === savedId ? finalItem : s
          )
        : [...pcServices, finalItem];
      next.sort((a, b) => a.sortOrder - b.sortOrder);
      onUpdatePcServices(next);
      setEditingPc(null);
      showNotice('ok', `Saved PC service "${finalItem.title}".`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to save PC service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePc = async (id: string) => {
    setSaving(true);
    try {
      await deletePcService(id);
      onUpdatePcServices(pcServices.filter((s) => s.id !== id));
      showNotice('ok', 'PC service removed from Firestore.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to delete service.');
    } finally {
      setSaving(false);
    }
  };

  const handleInquiryStatusChange = async (id: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      showNotice('ok', `Marked inquiry as ${status}.`);
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleRemoveInquiry = async (id: string) => {
    try {
      await deleteInquiry(id);
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      showNotice('ok', 'Inquiry deleted.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Failed to delete inquiry.');
    }
  };

  const navItems: { id: DashboardTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'branding', label: 'Branding & Hero', icon: Globe },
    { id: 'contact', label: 'Dabhra Map & Links', icon: MapPin },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'projects', label: 'Projects & GameZone', icon: FolderGit2 },
    { id: 'pc', label: 'PC Lab Services', icon: Cpu },
    { id: 'inquiries', label: 'Inquiries Inbox', icon: Inbox },
  ];

  const filteredInquiries =
    inquiryFilter === 'All'
      ? inquiries
      : inquiries.filter((inq) => inq.status === inquiryFilter);

  const newInquiryCount = inquiries.filter((i) => i.status === 'New').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-slate-200">
            <p className="font-display text-base font-bold text-slate-950 truncate">
              {draftSettings.brandName}
            </p>
            <p className="mt-0.5 text-xs font-mono text-slate-500 truncate">
              Owner · {ownerUser.email}
            </p>
          </div>

          <nav aria-label="Owner dashboard sections" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'inquiries' && newInquiryCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums opacity-90">
                      {newInquiryCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-200 space-y-2">
          <button
            type="button"
            onClick={onExitDashboard}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Live Website</span>
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Dashboard Top Bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-slate-500">
              {FIREBASE_PROJECT_ID} / {draftSettings.domain}
            </p>
            <h1 className="font-display text-xl font-bold text-slate-950">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitDashboard}
              className="lg:hidden px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              View Site
            </button>
            <button
              type="button"
              onClick={handleSeedAll}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Database className="w-4 h-4" aria-hidden="true" />
              <span>{saving ? 'Syncing...' : 'Sync All to Firebase'}</span>
            </button>
          </div>
        </header>

        <div className="p-6 lg:p-8 max-w-5xl w-full space-y-6">
          {toast && (
            <div
              role="status"
              className={`p-4 rounded-lg border text-xs font-medium flex items-center justify-between gap-4 ${
                toast.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-950'
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="underline font-semibold shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Training Courses</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
                    {courses.length}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Showcase Projects</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
                    {projects.length}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">PC Lab Services</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
                    {pcServices.length}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-slate-500">Inquiries Received</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums">
                    {inquiries.length}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-slate-950">
                  Firebase Connection & First-Time Sync
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {loadedFromFirestore
                    ? 'Your website is reading live documents from Cloud Firestore on project bbthdabhra. Any edits made in this dashboard update the public site immediately.'
                    : 'Your site is currently displaying built-in starter content because Firestore has not been seeded yet. Click "Sync All to Firebase" above to write the initial settings, courses, GameZone project, and PC services to your bbthdabhra Firestore database.'}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('branding')}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Edit Hero & About
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('contact')}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Update Phone, Map & Social Links
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    Check Student & PC Inquiries
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* BRANDING & HERO TAB */}
          {activeTab === 'branding' && (
            <form
              onSubmit={handleSaveSettingsSubmit}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.brandName}
                    value={draftSettings.brandName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, brandName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Primary Website Domain
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.domain}
                    value={draftSettings.domain}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, domain: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Location Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.locationName}
                    value={draftSettings.locationName}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, locationName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hero Eyebrow Line
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.heroEyebrow}
                    value={draftSettings.heroEyebrow}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, heroEyebrow: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hero Headline
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.heroHeadline}
                  value={draftSettings.heroHeadline}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, heroHeadline: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hero Subheadline
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={FIELD_LIMITS.heroSubheadline}
                  value={draftSettings.heroSubheadline}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, heroSubheadline: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hero Primary Button Label
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.heroCtaLabel}
                  value={draftSettings.heroCtaLabel}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, heroCtaLabel: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  About Section Heading
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.aboutTitle}
                  value={draftSettings.aboutTitle}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, aboutTitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  About Section Description
                </label>
                <textarea
                  rows={5}
                  required
                  maxLength={FIELD_LIMITS.aboutDescription}
                  value={draftSettings.aboutDescription}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, aboutDescription: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  <Check className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Branding & Copy'}</span>
                </button>
              </div>
            </form>
          )}

          {/* CONTACT, MAP & SOCIAL LINKS TAB */}
          {activeTab === 'contact' && (
            <form
              onSubmit={handleSaveSettingsSubmit}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.phone}
                    value={draftSettings.phone}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.whatsapp}
                    value={draftSettings.whatsapp}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, whatsapp: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Official Email
                  </label>
                  <input
                    type="email"
                    maxLength={FIELD_LIMITS.email}
                    value={draftSettings.email}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, email: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Dabhra Street Address
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.address}
                    value={draftSettings.address}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, address: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Opening Hours
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.hours}
                    value={draftSettings.hours}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, hours: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Google Map Search Query / Coordinates
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.mapQuery}
                    value={draftSettings.mapQuery}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, mapQuery: e.target.value })
                    }
                    placeholder="Dabhra, Sakti, Chhattisgarh 495688"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Google Maps Direct Share Link
                  </label>
                  <input
                    type="url"
                    maxLength={FIELD_LIMITS.mapLink}
                    value={draftSettings.mapLink}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, mapLink: e.target.value })
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-4">
                <p className="text-xs font-semibold text-slate-900">
                  Social & Creator Account URLs
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      GameZone Website URL
                    </label>
                    <input
                      type="url"
                      maxLength={FIELD_LIMITS.url}
                      value={draftSettings.gamezoneUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, gamezoneUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      itch.io Profile URL
                    </label>
                    <input
                      type="url"
                      maxLength={FIELD_LIMITS.url}
                      value={draftSettings.itchIoUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, itchIoUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      YouTube Channel URL
                    </label>
                    <input
                      type="url"
                      maxLength={FIELD_LIMITS.url}
                      value={draftSettings.youtubeUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, youtubeUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Instagram Profile URL
                    </label>
                    <input
                      type="url"
                      maxLength={FIELD_LIMITS.url}
                      value={draftSettings.instagramUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, instagramUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      GitHub Profile URL
                    </label>
                    <input
                      type="url"
                      maxLength={FIELD_LIMITS.url}
                      value={draftSettings.githubUrl}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, githubUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Google AdSense Placements (ca-pub-4868529078599636)
                    </p>
                    <p className="text-xs text-slate-500">
                      Toggle responsive ad units and paste your AdSense unit slot IDs for each position.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={draftSettings.adsEnabled}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, adsEnabled: e.target.checked })
                      }
                      className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                    />
                    <span>Show AdSense slots on public site</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Ad Slot 1 ID (Courses → Projects)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={draftSettings.adSlotPrimary}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, adSlotPrimary: e.target.value })
                      }
                      placeholder="e.g. 1234567890"
                      className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Ad Slot 2 ID (PC Lab → About)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={draftSettings.adSlotSecondary}
                      onChange={(e) =>
                        setDraftSettings({ ...draftSettings, adSlotSecondary: e.target.value })
                      }
                      placeholder="e.g. 0987654321"
                      className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  <Check className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Contact, Map & Links'}</span>
                </button>
              </div>
            </form>
          )}

          {/* COURSES MANAGER TAB */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Add, edit, or remove training courses displayed on {draftSettings.domain}.
                </p>
                <button
                  type="button"
                  onClick={openNewCourse}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Course</span>
                </button>
              </div>

              {editingCourse && (
                <form
                  onSubmit={handleSaveCourseSubmit}
                  className="bg-white border border-blue-300 rounded-xl p-6 space-y-4"
                >
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Edit Course Track
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.title}
                        value={editingCourse.title}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, title: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Category
                      </label>
                      <select
                        value={editingCourse.category}
                        onChange={(e) =>
                          setEditingCourse({
                            ...editingCourse,
                            category: e.target.value as CourseCategory,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      >
                        <option value="App Dev">App Dev</option>
                        <option value="Game Dev">Game Dev</option>
                        <option value="Web Dev">Web Dev</option>
                        <option value="Cybersecurity">Cybersecurity</option>
                        <option value="PC Hardware">PC Hardware</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Duration
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.duration}
                        value={editingCourse.duration}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, duration: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Level
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.level}
                        value={editingCourse.level}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, level: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mode
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.mode}
                        value={editingCourse.mode}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, mode: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tools & Stack
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.tools}
                        value={editingCourse.tools}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, tools: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Summary
                    </label>
                    <textarea
                      rows={2}
                      required
                      maxLength={FIELD_LIMITS.summary}
                      value={editingCourse.summary}
                      onChange={(e) =>
                        setEditingCourse({ ...editingCourse, summary: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Syllabus Modules (one per line, up to 8)
                    </label>
                    <textarea
                      rows={4}
                      value={syllabusText}
                      onChange={(e) => setSyllabusText(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <span>Display Order:</span>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={editingCourse.sortOrder}
                        onChange={(e) =>
                          setEditingCourse({
                            ...editingCourse,
                            sortOrder: Number(e.target.value) || 1,
                          })
                        }
                        className="w-20 px-2 py-1 border border-slate-300 rounded tabular-nums"
                      />
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCourse(null)}
                        className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                      >
                        {saving ? 'Saving...' : 'Save Course'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        #{course.sortOrder} · {course.category} · {course.duration}
                      </p>
                      <p className="mt-1 font-display text-base font-bold text-slate-950 truncate">
                        {course.title}
                      </p>
                      <p className="text-xs text-slate-600 truncate">{course.tools}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditCourse(course)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course.id)}
                        aria-label={`Delete ${course.title}`}
                        className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PROJECTS & GAMEZONE TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Manage GameZone (gamezonedabhara.web.app) and studio engineering projects.
                </p>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>

              {editingProject && (
                <form
                  onSubmit={handleSaveProjectSubmit}
                  className="bg-white border border-blue-300 rounded-xl p-6 space-y-4"
                >
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Edit Project
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.title}
                        value={editingProject.title}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, title: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Category
                      </label>
                      <select
                        value={editingProject.category}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            category: e.target.value as ProjectCategory,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      >
                        <option value="Game">Game</option>
                        <option value="Web">Web</option>
                        <option value="App">App</option>
                        <option value="Security">Security</option>
                        <option value="Hardware">Hardware</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Live URL
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.url}
                        value={editingProject.liveUrl}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, liveUrl: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Secondary / itch.io / Source URL
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.url}
                        value={editingProject.sourceUrl}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, sourceUrl: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tech Stack
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.tools}
                        value={editingProject.techStack}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, techStack: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Visual Artwork
                      </label>
                      <select
                        value={editingProject.imageKey}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            imageKey: e.target.value as ImageAssetKey,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      >
                        <option value="gamezone">GameZone Showcase Display</option>
                        <option value="coding">App & Security Workstation</option>
                        <option value="hero">Tech Studio Dual Screen</option>
                        <option value="custom_pc">Custom Workstation PC</option>
                        <option value="training_hub">Dabhra Training Studio</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Highlight / Outcome Line
                    </label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.outcomeMetric}
                      value={editingProject.outcomeMetric}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          outcomeMetric: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      required
                      maxLength={FIELD_LIMITS.projectSummary}
                      value={editingProject.summary}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, summary: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <span>Order:</span>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={editingProject.sortOrder}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            sortOrder: Number(e.target.value) || 1,
                          })
                        }
                        className="w-20 px-2 py-1 border border-slate-300 rounded tabular-nums"
                      />
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProject(null)}
                        className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                      >
                        {saving ? 'Saving...' : 'Save Project'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        #{project.sortOrder} · {project.category} · {project.liveUrl || 'No URL'}
                      </p>
                      <p className="mt-1 font-display text-base font-bold text-slate-950 truncate">
                        {project.title}
                      </p>
                      <p className="text-xs text-slate-600 truncate">{project.techStack}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingProject({ ...project })}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project.id)}
                        aria-label={`Delete ${project.title}`}
                        className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PC LAB SERVICES TAB */}
          {activeTab === 'pc' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Manage custom PC building, upgrades, diagnostics, and networking packages.
                </p>
                <button
                  type="button"
                  onClick={openNewPc}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add PC Service</span>
                </button>
              </div>

              {editingPc && (
                <form
                  onSubmit={handleSavePcSubmit}
                  className="bg-white border border-blue-300 rounded-xl p-6 space-y-4"
                >
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Edit PC Workshop Service
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.title}
                        value={editingPc.title}
                        onChange={(e) =>
                          setEditingPc({ ...editingPc, title: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Category
                      </label>
                      <select
                        value={editingPc.category}
                        onChange={(e) =>
                          setEditingPc({
                            ...editingPc,
                            category: e.target.value as PcServiceCategory,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      >
                        <option value="Custom Build">Custom Build</option>
                        <option value="Upgrade">Upgrade</option>
                        <option value="Diagnostics">Diagnostics</option>
                        <option value="Networking">Networking</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Pricing Label
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.priceLabel}
                        value={editingPc.priceLabel}
                        onChange={(e) =>
                          setEditingPc({ ...editingPc, priceLabel: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Turnaround
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.turnaround}
                        value={editingPc.turnaround}
                        onChange={(e) =>
                          setEditingPc({ ...editingPc, turnaround: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Summary
                    </label>
                    <textarea
                      rows={2}
                      required
                      maxLength={FIELD_LIMITS.summary}
                      value={editingPc.summary}
                      onChange={(e) =>
                        setEditingPc({ ...editingPc, summary: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Deliverables (one per line, up to 6)
                    </label>
                    <textarea
                      rows={4}
                      value={deliverablesText}
                      onChange={(e) => setDeliverablesText(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <span>Order:</span>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={editingPc.sortOrder}
                        onChange={(e) =>
                          setEditingPc({
                            ...editingPc,
                            sortOrder: Number(e.target.value) || 1,
                          })
                        }
                        className="w-20 px-2 py-1 border border-slate-300 rounded tabular-nums"
                      />
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingPc(null)}
                        className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                      >
                        {saving ? 'Saving...' : 'Save PC Service'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
                {pcServices.map((service) => (
                  <div
                    key={service.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        #{service.sortOrder} · {service.category} · {service.priceLabel}
                      </p>
                      <p className="mt-1 font-display text-base font-bold text-slate-950 truncate">
                        {service.title}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        Turnaround: {service.turnaround}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditPc(service)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePc(service.id)}
                        aria-label={`Delete ${service.title}`}
                        className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* INQUIRIES INBOX TAB */}
          {activeTab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  {(['All', 'New', 'Contacted', 'Resolved'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInquiryFilter(st)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                        inquiryFilter === st
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={loadInquiries}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg"
                >
                  Refresh Inbox
                </button>
              </div>

              {inquiriesLoading ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
                  Loading inquiries from Firestore...
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No inquiries match this filter yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-mono text-slate-500">
                            {inq.topic} · {inq.createdAtLabel}
                          </p>
                          <h3 className="mt-1 font-display text-base font-bold text-slate-950">
                            {inq.name} — <span className="font-mono">{inq.phone}</span>
                          </h3>
                          {(inq.email || inq.referenceTitle) && (
                            <p className="text-xs text-slate-600 mt-0.5">
                              {inq.referenceTitle && <span>Subject: {inq.referenceTitle}</span>}
                              {inq.referenceTitle && inq.email && <span> · </span>}
                              {inq.email && <span>{inq.email}</span>}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${inq.name}`}
                            value={inq.status}
                            onChange={(e) =>
                              handleInquiryStatusChange(inq.id, e.target.value as InquiryStatus)
                            }
                            className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemoveInquiry(inq.id)}
                            aria-label={`Delete inquiry from ${inq.name}`}
                            className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-slate-700 bg-slate-50 border border-slate-100 rounded-lg p-3.5 whitespace-pre-line">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

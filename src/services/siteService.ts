import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType, PRIMARY_OWNER_EMAIL } from '../firebase';
import {
  DEFAULT_COURSES,
  DEFAULT_PC_SERVICES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultSiteData';
import {
  clampText,
  FIELD_LIMITS,
  sanitizeId,
  type CourseItem,
  type ImageAssetKey,
  type InquiryItem,
  type InquiryStatus,
  type InquiryTopic,
  type PcServiceItem,
  type ProjectItem,
  type PublicSiteBundle,
  type SiteSettings,
} from '../types/site';

function formatTimestamp(ts: unknown): string {
  if (!ts) return 'Just now';
  if (typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  return String(ts);
}

export async function checkIsOwnerUser(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (
    user.email &&
    user.email.toLowerCase() === PRIMARY_OWNER_EMAIL.toLowerCase() &&
    user.emailVerified
  ) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function fetchPublicSiteData(): Promise<PublicSiteBundle> {
  let settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
  let courses: CourseItem[] = [...DEFAULT_COURSES];
  let projects: ProjectItem[] = [...DEFAULT_PROJECTS];
  let pcServices: PcServiceItem[] = [...DEFAULT_PC_SERVICES];
  let loadedFromFirestore = false;

  try {
    const [settingsSnap, coursesSnap, projectsSnap, servicesSnap] = await Promise.all([
      getDoc(doc(db, 'siteSettings', 'main')),
      getDocs(query(collection(db, 'courses'), orderBy('sortOrder', 'asc'), limit(30))),
      getDocs(query(collection(db, 'projects'), orderBy('sortOrder', 'asc'), limit(30))),
      getDocs(query(collection(db, 'pcServices'), orderBy('sortOrder', 'asc'), limit(30))),
    ]);

    if (settingsSnap.exists()) {
      const data = settingsSnap.data();
      settings = {
        ...DEFAULT_SITE_SETTINGS,
        brandName: String(data.brandName ?? DEFAULT_SITE_SETTINGS.brandName),
        domain: String(data.domain ?? DEFAULT_SITE_SETTINGS.domain),
        locationName: String(data.locationName ?? DEFAULT_SITE_SETTINGS.locationName),
        heroEyebrow: String(data.heroEyebrow ?? DEFAULT_SITE_SETTINGS.heroEyebrow),
        heroHeadline: String(data.heroHeadline ?? DEFAULT_SITE_SETTINGS.heroHeadline),
        heroSubheadline: String(data.heroSubheadline ?? DEFAULT_SITE_SETTINGS.heroSubheadline),
        heroCtaLabel: String(data.heroCtaLabel ?? DEFAULT_SITE_SETTINGS.heroCtaLabel),
        aboutTitle: String(data.aboutTitle ?? DEFAULT_SITE_SETTINGS.aboutTitle),
        aboutDescription: String(data.aboutDescription ?? DEFAULT_SITE_SETTINGS.aboutDescription),
        phone: String(data.phone ?? DEFAULT_SITE_SETTINGS.phone),
        whatsapp: String(data.whatsapp ?? DEFAULT_SITE_SETTINGS.whatsapp),
        email: String(data.email ?? DEFAULT_SITE_SETTINGS.email),
        address: String(data.address ?? DEFAULT_SITE_SETTINGS.address),
        hours: String(data.hours ?? DEFAULT_SITE_SETTINGS.hours),
        mapQuery: String(data.mapQuery ?? DEFAULT_SITE_SETTINGS.mapQuery),
        mapLink: String(data.mapLink ?? DEFAULT_SITE_SETTINGS.mapLink),
        gamezoneUrl:
          String(data.gamezoneUrl ?? DEFAULT_SITE_SETTINGS.gamezoneUrl) ===
          'https://gamezonedabhra.web.app'
            ? DEFAULT_SITE_SETTINGS.gamezoneUrl
            : String(data.gamezoneUrl ?? DEFAULT_SITE_SETTINGS.gamezoneUrl),
        itchIoUrl: String(data.itchIoUrl ?? DEFAULT_SITE_SETTINGS.itchIoUrl),
        youtubeUrl: String(data.youtubeUrl ?? DEFAULT_SITE_SETTINGS.youtubeUrl),
        instagramUrl: String(data.instagramUrl ?? DEFAULT_SITE_SETTINGS.instagramUrl),
        githubUrl: String(data.githubUrl ?? DEFAULT_SITE_SETTINGS.githubUrl),
        adsEnabled:
          typeof data.adsEnabled === 'boolean'
            ? data.adsEnabled
            : DEFAULT_SITE_SETTINGS.adsEnabled,
        adSlotPrimary: String(data.adSlotPrimary ?? DEFAULT_SITE_SETTINGS.adSlotPrimary),
        adSlotSecondary: String(
          data.adSlotSecondary ?? DEFAULT_SITE_SETTINGS.adSlotSecondary
        ),
      };
      loadedFromFirestore = true;
    }

    if (!coursesSnap.empty) {
      courses = coursesSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          category: data.category,
          duration: String(data.duration ?? ''),
          level: String(data.level ?? ''),
          mode: String(data.mode ?? ''),
          summary: String(data.summary ?? ''),
          tools: String(data.tools ?? ''),
          syllabus: Array.isArray(data.syllabus) ? data.syllabus.map(String) : [],
          featured: Boolean(data.featured),
          sortOrder: Number(data.sortOrder ?? 10),
        };
      });
      loadedFromFirestore = true;
    }

    if (!projectsSnap.empty) {
      projects = projectsSnap.docs.map((d) => {
        const data = d.data();
        const imageKey = (['hero', 'gamezone', 'coding', 'custom_pc', 'training_hub'].includes(
          String(data.imageKey)
        )
          ? data.imageKey
          : 'coding') as ImageAssetKey;
        const rawLiveUrl = String(data.liveUrl ?? '');
        const rawSourceUrl = String(data.sourceUrl ?? '');
        const rawOutcome = String(data.outcomeMetric ?? '');
        return {
          id: d.id,
          title: String(data.title ?? ''),
          category: data.category,
          summary: String(data.summary ?? ''),
          outcomeMetric: rawOutcome.replace('gamezonedabhra.web.app', 'gamezonedabhara.web.app'),
          techStack: String(data.techStack ?? ''),
          liveUrl:
            rawLiveUrl === 'https://gamezonedabhra.web.app'
              ? 'https://gamezonedabhara.web.app'
              : rawLiveUrl,
          sourceUrl:
            rawSourceUrl === 'https://gamezonedabhra.web.app'
              ? 'https://gamezonedabhara.web.app'
              : rawSourceUrl,
          imageKey,
          featured: Boolean(data.featured),
          sortOrder: Number(data.sortOrder ?? 10),
        };
      });
      loadedFromFirestore = true;
    }

    if (!servicesSnap.empty) {
      pcServices = servicesSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          category: data.category,
          priceLabel: String(data.priceLabel ?? ''),
          summary: String(data.summary ?? ''),
          deliverables: Array.isArray(data.deliverables) ? data.deliverables.map(String) : [],
          turnaround: String(data.turnaround ?? ''),
          sortOrder: Number(data.sortOrder ?? 10),
        };
      });
      loadedFromFirestore = true;
    }
  } catch (err) {
    // Public fallback: if Firestore rules aren't deployed yet or project is offline, keep rich defaults visible
    console.warn('Using bundled site defaults until Firestore is initialized:', err);
  }

  return {
    settings,
    courses,
    projects,
    pcServices,
    loadedFromFirestore,
  };
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'siteSettings/main';
  try {
    const payload = {
      brandName: clampText(settings.brandName, FIELD_LIMITS.brandName) || 'Bhardwaj Brothers Tech Hub',
      domain: clampText(settings.domain, FIELD_LIMITS.domain) || 'bbthdabhra.web.app',
      locationName: clampText(settings.locationName, FIELD_LIMITS.locationName) || 'Dabhra',
      heroEyebrow: clampText(settings.heroEyebrow, FIELD_LIMITS.heroEyebrow) || 'Dabhra Tech Hub',
      heroHeadline: clampText(settings.heroHeadline, FIELD_LIMITS.heroHeadline) || 'Build real software & PCs.',
      heroSubheadline: clampText(settings.heroSubheadline, FIELD_LIMITS.heroSubheadline) || 'Tech training in Dabhra.',
      heroCtaLabel: clampText(settings.heroCtaLabel, FIELD_LIMITS.heroCtaLabel) || 'Explore Tracks',
      aboutTitle: clampText(settings.aboutTitle, FIELD_LIMITS.aboutTitle) || 'About Us',
      aboutDescription: clampText(settings.aboutDescription, FIELD_LIMITS.aboutDescription) || 'Tech studio in Dabhra.',
      phone: clampText(settings.phone, FIELD_LIMITS.phone) || '+91 98260 00000',
      whatsapp: clampText(settings.whatsapp, FIELD_LIMITS.whatsapp),
      email: clampText(settings.email, FIELD_LIMITS.email),
      address: clampText(settings.address, FIELD_LIMITS.address) || 'Dabhra, Chhattisgarh',
      hours: clampText(settings.hours, FIELD_LIMITS.hours) || 'Mon - Sat',
      mapQuery: clampText(settings.mapQuery, FIELD_LIMITS.mapQuery) || 'Dabhra, Chhattisgarh',
      mapLink: clampText(settings.mapLink, FIELD_LIMITS.mapLink),
      gamezoneUrl: clampText(settings.gamezoneUrl, FIELD_LIMITS.url),
      itchIoUrl: clampText(settings.itchIoUrl, FIELD_LIMITS.url),
      youtubeUrl: clampText(settings.youtubeUrl, FIELD_LIMITS.url),
      instagramUrl: clampText(settings.instagramUrl, FIELD_LIMITS.url),
      githubUrl: clampText(settings.githubUrl, FIELD_LIMITS.url),
      adsEnabled: Boolean(settings.adsEnabled),
      adSlotPrimary: clampText(settings.adSlotPrimary, 40),
      adSlotSecondary: clampText(settings.adSlotSecondary, 40),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCourse(course: CourseItem): Promise<string> {
  const id = sanitizeId(course.id || course.title, 'course');
  const path = `courses/${id}`;
  try {
    const cleanSyllabus = course.syllabus
      .map((s) => clampText(s, FIELD_LIMITS.listItem))
      .filter(Boolean)
      .slice(0, 8);
    await setDoc(doc(db, 'courses', id), {
      title: clampText(course.title, FIELD_LIMITS.title) || 'Untitled Track',
      category: course.category,
      duration: clampText(course.duration, FIELD_LIMITS.duration) || '8 Weeks',
      level: clampText(course.level, FIELD_LIMITS.level) || 'All Levels',
      mode: clampText(course.mode, FIELD_LIMITS.mode) || 'Dabhra Lab',
      summary: clampText(course.summary, FIELD_LIMITS.summary) || 'Hands-on training track.',
      tools: clampText(course.tools, FIELD_LIMITS.tools) || 'Modern Stack',
      syllabus: cleanSyllabus,
      featured: Boolean(course.featured),
      sortOrder: Math.max(0, Math.min(1000, Number(course.sortOrder) || 1)),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCourse(id: string): Promise<void> {
  const safeId = sanitizeId(id, 'course');
  const path = `courses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'courses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveProject(project: ProjectItem): Promise<string> {
  const id = sanitizeId(project.id || project.title, 'project');
  const path = `projects/${id}`;
  try {
    await setDoc(doc(db, 'projects', id), {
      title: clampText(project.title, FIELD_LIMITS.title) || 'Untitled Project',
      category: project.category,
      summary: clampText(project.summary, FIELD_LIMITS.projectSummary) || 'Project built in Dabhra.',
      outcomeMetric: clampText(project.outcomeMetric, FIELD_LIMITS.outcomeMetric),
      techStack: clampText(project.techStack, FIELD_LIMITS.tools) || 'Custom Stack',
      liveUrl: clampText(project.liveUrl, FIELD_LIMITS.url),
      sourceUrl: clampText(project.sourceUrl, FIELD_LIMITS.url),
      imageKey: project.imageKey || 'coding',
      featured: Boolean(project.featured),
      sortOrder: Math.max(0, Math.min(1000, Number(project.sortOrder) || 1)),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const safeId = sanitizeId(id, 'project');
  const path = `projects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'projects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePcService(service: PcServiceItem): Promise<string> {
  const id = sanitizeId(service.id || service.title, 'pc');
  const path = `pcServices/${id}`;
  try {
    const cleanDeliverables = service.deliverables
      .map((d) => clampText(d, FIELD_LIMITS.listItem))
      .filter(Boolean)
      .slice(0, 6);
    await setDoc(doc(db, 'pcServices', id), {
      title: clampText(service.title, FIELD_LIMITS.title) || 'Custom PC Service',
      category: service.category,
      priceLabel: clampText(service.priceLabel, FIELD_LIMITS.priceLabel) || 'Custom Quote',
      summary: clampText(service.summary, FIELD_LIMITS.summary) || 'Hardware workshop service.',
      deliverables: cleanDeliverables,
      turnaround: clampText(service.turnaround, FIELD_LIMITS.turnaround) || '24 Hours',
      sortOrder: Math.max(0, Math.min(1000, Number(service.sortOrder) || 1)),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePcService(id: string): Promise<void> {
  const safeId = sanitizeId(id, 'pc');
  const path = `pcServices/${safeId}`;
  try {
    await deleteDoc(doc(db, 'pcServices', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedAllDefaultsToFirestore(bundle: {
  settings: SiteSettings;
  courses: CourseItem[];
  projects: ProjectItem[];
  pcServices: PcServiceItem[];
}): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'siteSettings', 'main'), {
      ...bundle.settings,
      updatedAt: serverTimestamp(),
    });
    bundle.courses.forEach((c) => {
      const id = sanitizeId(c.id || c.title, 'course');
      batch.set(doc(db, 'courses', id), {
        title: clampText(c.title, FIELD_LIMITS.title),
        category: c.category,
        duration: clampText(c.duration, FIELD_LIMITS.duration),
        level: clampText(c.level, FIELD_LIMITS.level),
        mode: clampText(c.mode, FIELD_LIMITS.mode),
        summary: clampText(c.summary, FIELD_LIMITS.summary),
        tools: clampText(c.tools, FIELD_LIMITS.tools),
        syllabus: c.syllabus.slice(0, 8).map((s) => clampText(s, FIELD_LIMITS.listItem)),
        featured: Boolean(c.featured),
        sortOrder: Number(c.sortOrder) || 1,
        updatedAt: serverTimestamp(),
      });
    });
    bundle.projects.forEach((p) => {
      const id = sanitizeId(p.id || p.title, 'project');
      batch.set(doc(db, 'projects', id), {
        title: clampText(p.title, FIELD_LIMITS.title),
        category: p.category,
        summary: clampText(p.summary, FIELD_LIMITS.projectSummary),
        outcomeMetric: clampText(p.outcomeMetric, FIELD_LIMITS.outcomeMetric),
        techStack: clampText(p.techStack, FIELD_LIMITS.tools),
        liveUrl: clampText(p.liveUrl, FIELD_LIMITS.url),
        sourceUrl: clampText(p.sourceUrl, FIELD_LIMITS.url),
        imageKey: p.imageKey,
        featured: Boolean(p.featured),
        sortOrder: Number(p.sortOrder) || 1,
        updatedAt: serverTimestamp(),
      });
    });
    bundle.pcServices.forEach((s) => {
      const id = sanitizeId(s.id || s.title, 'pc');
      batch.set(doc(db, 'pcServices', id), {
        title: clampText(s.title, FIELD_LIMITS.title),
        category: s.category,
        priceLabel: clampText(s.priceLabel, FIELD_LIMITS.priceLabel),
        summary: clampText(s.summary, FIELD_LIMITS.summary),
        deliverables: s.deliverables.slice(0, 6).map((d) => clampText(d, FIELD_LIMITS.listItem)),
        turnaround: clampText(s.turnaround, FIELD_LIMITS.turnaround),
        sortOrder: Number(s.sortOrder) || 1,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}

export async function submitInquiry(input: {
  name: string;
  phone: string;
  email: string;
  topic: InquiryTopic;
  referenceTitle: string;
  message: string;
}): Promise<void> {
  const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      name: clampText(input.name, FIELD_LIMITS.inquiryName),
      phone: clampText(input.phone, FIELD_LIMITS.phone),
      email: clampText(input.email, FIELD_LIMITS.email),
      topic: input.topic,
      referenceTitle: clampText(input.referenceTitle, FIELD_LIMITS.inquiryRef),
      message: clampText(input.message, FIELD_LIMITS.inquiryMessage),
      status: 'New',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInquiries(): Promise<InquiryItem[]> {
  const path = 'inquiries';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(50))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        phone: String(data.phone ?? ''),
        email: String(data.email ?? ''),
        topic: data.topic as InquiryTopic,
        referenceTitle: String(data.referenceTitle ?? ''),
        message: String(data.message ?? ''),
        status: (data.status as InquiryStatus) || 'New',
        createdAtLabel: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  const safeId = sanitizeId(id, 'inq');
  const path = `inquiries/${safeId}`;
  try {
    await updateDoc(doc(db, 'inquiries', safeId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  const safeId = sanitizeId(id, 'inq');
  const path = `inquiries/${safeId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

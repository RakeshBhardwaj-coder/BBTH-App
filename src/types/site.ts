export type CourseCategory = 'App Dev' | 'Game Dev' | 'Web Dev' | 'Cybersecurity' | 'PC Hardware';
export type ProjectCategory = 'Game' | 'Web' | 'App' | 'Security' | 'Hardware';
export type PcServiceCategory = 'Custom Build' | 'Upgrade' | 'Diagnostics' | 'Networking';
export type InquiryTopic =
  | 'Course Training'
  | 'Custom PC Build'
  | 'App / Web / Game Project'
  | 'Cybersecurity / General';
export type InquiryStatus = 'New' | 'Contacted' | 'Resolved';

export type ImageAssetKey = 'hero' | 'gamezone' | 'coding' | 'custom_pc' | 'training_hub';

export interface SiteSettings {
  brandName: string;
  domain: string;
  locationName: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaLabel: string;
  aboutTitle: string;
  aboutDescription: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  mapQuery: string;
  mapLink: string;
  gamezoneUrl: string;
  itchIoUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  githubUrl: string;
  adsEnabled: boolean;
  adSlotPrimary: string;
  adSlotSecondary: string;
}

export interface CourseItem {
  id: string;
  title: string;
  category: CourseCategory;
  duration: string;
  level: string;
  mode: string;
  summary: string;
  tools: string;
  syllabus: string[];
  featured: boolean;
  sortOrder: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  outcomeMetric: string;
  techStack: string;
  liveUrl: string;
  sourceUrl: string;
  imageKey: ImageAssetKey;
  featured: boolean;
  sortOrder: number;
}

export interface PcServiceItem {
  id: string;
  title: string;
  category: PcServiceCategory;
  priceLabel: string;
  summary: string;
  deliverables: string[];
  turnaround: string;
  sortOrder: number;
}

export interface InquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  topic: InquiryTopic;
  referenceTitle: string;
  message: string;
  status: InquiryStatus;
  createdAtLabel: string;
}

export interface PublicSiteBundle {
  settings: SiteSettings;
  courses: CourseItem[];
  projects: ProjectItem[];
  pcServices: PcServiceItem[];
  loadedFromFirestore: boolean;
}

export const FIELD_LIMITS = {
  brandName: 80,
  domain: 80,
  locationName: 100,
  heroEyebrow: 100,
  heroHeadline: 160,
  heroSubheadline: 400,
  heroCtaLabel: 60,
  aboutTitle: 120,
  aboutDescription: 1200,
  phone: 40,
  whatsapp: 40,
  email: 120,
  address: 240,
  hours: 120,
  mapQuery: 200,
  mapLink: 300,
  url: 240,
  title: 100,
  duration: 40,
  level: 40,
  mode: 60,
  summary: 400,
  projectSummary: 450,
  outcomeMetric: 80,
  tools: 120,
  priceLabel: 60,
  turnaround: 60,
  listItem: 100,
  inquiryName: 100,
  inquiryRef: 120,
  inquiryMessage: 1000,
} as const;

export function clampText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  if (cleaned.length > 0 && /^[a-zA-Z0-9_-]+$/.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

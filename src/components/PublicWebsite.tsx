import { lazy, Suspense, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  Gamepad2,
  Github,
  Globe,
  Instagram,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import { IMAGE_ASSET_MAP } from '../data/defaultSiteData';
import { submitInquiry } from '../services/siteService';
import type {
  CourseCategory,
  CourseItem,
  InquiryTopic,
  PcServiceItem,
  ProjectItem,
  SiteSettings,
} from '../types/site';
import { AdSlot } from './AdSlot';
import { ResilientImage } from './ResilientImage';
import { VirtualPcBuilderStudio } from './VirtualPcBuilderStudio';

const TechHub3DViewport = lazy(() =>
  import('./TechHub3DViewport').then((m) => ({ default: m.TechHub3DViewport }))
);

interface PublicWebsiteProps {
  settings: SiteSettings;
  courses: CourseItem[];
  projects: ProjectItem[];
  pcServices: PcServiceItem[];
  onOpenPortal: () => void;
  isOwnerSignedIn: boolean;
}

type CourseFilter = 'All' | CourseCategory;

const COURSE_FILTERS: { id: CourseFilter; label: string }[] = [
  { id: 'All', label: 'All Tracks' },
  { id: 'App Dev', label: 'App Dev' },
  { id: 'Game Dev', label: 'Game Dev' },
  { id: 'Web Dev', label: 'Web Dev' },
  { id: 'Cybersecurity', label: 'Cybersecurity' },
  { id: 'PC Hardware', label: 'PC Hardware' },
];

export function PublicWebsite({
  settings,
  courses,
  projects,
  pcServices,
  onOpenPortal,
  isOwnerSignedIn,
}: PublicWebsiteProps) {
  const [courseFilter, setCourseFilter] = useState<CourseFilter>('All');
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(
    courses[0]?.id ?? null
  );
  const [builderOpen, setBuilderOpen] = useState(false);

  // Contact / Inquiry Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('Course Training');
  const [referenceTitle, setReferenceTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const filteredCourses =
    courseFilter === 'All'
      ? courses
      : courses.filter((course) => course.category === courseFilter);

  const featuredGameZone =
    projects.find(
      (p) =>
        p.liveUrl.toLowerCase().includes('gamezonedabhara') ||
        p.liveUrl.toLowerCase().includes('gamezonedabhra') ||
        p.id === 'project-gamezone'
    ) || projects[0];

  const otherProjects = projects.filter((p) => p.id !== featuredGameZone?.id);

  const handleQuickInquire = (nextTopic: InquiryTopic, refName: string) => {
    setTopic(nextTopic);
    setReferenceTitle(refName);
    setSubmitState('idle');
    const el = document.getElementById('contact-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setSubmitState('error');
      setSubmitMessage('Please enter your name, contact number, and inquiry details.');
      return;
    }
    setSubmitting(true);
    setSubmitState('idle');
    try {
      await submitInquiry({
        name,
        phone,
        email,
        topic,
        referenceTitle,
        message,
      });
      setSubmitState('success');
      setSubmitMessage(
        'Inquiry received. Bhardwaj Brothers Tech Hub in Dabhra will contact you shortly.'
      );
      setName('');
      setPhone('');
      setEmail('');
      setReferenceTitle('');
      setMessage('');
    } catch (err) {
      setSubmitState('error');
      setSubmitMessage(
        err instanceof Error
          ? 'Could not save inquiry to Firebase yet. Please call or message directly on our contact number.'
          : 'Submission failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    settings.mapQuery || 'Dabhra, Chhattisgarh'
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  const resolvedGamezoneUrl = settings.gamezoneUrl?.trim() || 'https://gamezonedabhara.web.app';
  const gamezoneHostLabel = resolvedGamezoneUrl
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');

  const socialLinks = [
    {
      label: 'GameZone Portal',
      handle: gamezoneHostLabel,
      url: resolvedGamezoneUrl,
      icon: Gamepad2,
    },
    {
      label: 'itch.io Games',
      handle: 'Indie Builds & WebGL',
      url: settings.itchIoUrl,
      icon: Globe,
    },
    {
      label: 'YouTube Channel',
      handle: 'Devlogs & Tutorials',
      url: settings.youtubeUrl,
      icon: Youtube,
    },
    {
      label: 'Instagram',
      handle: 'Studio Updates',
      url: settings.instagramUrl,
      icon: Instagram,
    },
    {
      label: 'GitHub',
      handle: 'Code & Open Tools',
      url: settings.githubUrl,
      icon: Github,
    },
  ].filter((item) => Boolean(item.url));

  const cleanWhatsappDigits = settings.whatsapp.replace(/[^0-9]/g, '');

  return (
    <main id="top" className="bg-slate-50 text-slate-900">
      {/* HERO SECTION */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-mono font-medium text-blue-700 tracking-wide">
                {settings.heroEyebrow}
              </p>

              <h1
                className="mt-4 font-display font-bold tracking-tight text-slate-950 leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                {settings.heroHeadline}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {settings.heroSubheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#courses"
                  className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  {settings.heroCtaLabel}
                </a>

                <a
                  href={resolvedGamezoneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 hover:text-blue-700 underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 py-2"
                >
                  <span>Visit GameZone Studio</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-slate-500">
                <span>{settings.domain}</span>
                <span aria-hidden="true">·</span>
                <span>{settings.locationName}</span>
                <span aria-hidden="true">·</span>
                <span>{settings.phone}</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-[360px] sm:h-[420px] lg:h-full lg:min-h-[470px] rounded-xl overflow-hidden border border-slate-200 bg-slate-950">
                <Suspense
                  fallback={
                    <ResilientImage
                      src={IMAGE_ASSET_MAP.hero.src}
                      alt={IMAGE_ASSET_MAP.hero.alt}
                      className="w-full h-full object-cover"
                    />
                  }
                >
                  <TechHub3DViewport
                    variant="hero"
                    fallbackSrc={IMAGE_ASSET_MAP.hero.src}
                    fallbackAlt={IMAGE_ASSET_MAP.hero.alt}
                    label="Dabhra Engineering Desk"
                  />
                </Suspense>
              </div>
            </div>
          </div>

          {/* 4-Column Credential Strip below Hero Split */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Primary Campus</p>
              <p className="mt-1 font-display text-lg font-semibold text-slate-950">
                Dabhra, Chhattisgarh
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Technical Curriculum</p>
              <p className="mt-1 font-display text-lg font-semibold text-slate-950 tabular-nums">
                {courses.length} Hands-On Tracks
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Gaming Division</p>
              <a
                href={resolvedGamezoneUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block font-display text-lg font-semibold text-slate-950 hover:text-blue-700 transition-colors"
              >
                {gamezoneHostLabel}
              </a>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Hardware Bench</p>
              <p className="mt-1 font-display text-lg font-semibold text-slate-950 tabular-nums">
                Custom PCs & Diagnostics
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COURSES & TRAINING TRACKS */}
      <section id="courses" className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <p className="text-xs font-mono font-medium text-blue-700">
              Training Programs · Dabhra
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Engineering & Technical Courses
            </h2>
            <p className="mt-3 text-base text-slate-600 max-w-2xl">
              Structured mentorship across app development, game creation, modern web engineering,
              cybersecurity defense, and PC hardware architecture.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter courses by technical track"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto"
          >
            {COURSE_FILTERS.map((tab) => {
              const active = courseFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCourseFilter(tab.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[36px] ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="mt-10 bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-base font-medium text-slate-700">
              No courses listed under this category yet.
            </p>
            <button
              type="button"
              onClick={() => setCourseFilter('All')}
              className="mt-4 px-4 py-2 text-xs font-semibold text-blue-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Show All Tracks
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCourses.map((course, idx) => {
              const isExpanded = expandedCourseId === course.id;
              return (
                <article
                  key={course.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                      <span className="font-mono">
                        {String(idx + 1).padStart(2, '0')}. {course.category}
                      </span>
                      <span className="tabular-nums">
                        {course.duration} · {course.level}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold text-slate-950 tracking-tight">
                      {course.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {course.summary}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold text-slate-700">Stack:</span>
                      <span>{course.tools}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.mode}</span>
                    </div>

                    {isExpanded && course.syllabus.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-100">
                        <p className="text-xs font-semibold text-slate-800 mb-2">
                          Core Modules Covered
                        </p>
                        <ul className="space-y-1.5 text-sm text-slate-600">
                          {course.syllabus.map((moduleItem, mIdx) => (
                            <li key={mIdx} className="flex items-start gap-2">
                              <span className="font-mono text-xs text-blue-700 mt-0.5 tabular-nums">
                                0{mIdx + 1}.
                              </span>
                              <span>{moduleItem}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCourseId(isExpanded ? null : course.id)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 py-2 whitespace-nowrap shrink-0"
                    >
                      <span>{isExpanded ? 'Hide Syllabus' : 'View Syllabus'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickInquire('Course Training', course.title)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-blue-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[38px]"
                    >
                      Join Next Batch
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {settings.adsEnabled && (
        <div className="bg-slate-50 border-t border-slate-200">
          <AdSlot
            slotId={settings.adSlotPrimary}
            positionLabel="Courses → Projects"
            enabled={settings.adsEnabled}
            tone="light"
          />
        </div>
      )}

      {/* FEATURED PROJECTS & GAMEZONE SHOWCASE */}
      <section id="projects" className="bg-slate-950 text-slate-100 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-800">
            <div>
              <p className="text-xs font-mono font-medium text-blue-400">
                Production Releases & Linked Platforms
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Studio Projects & GameZone
              </h2>
              <p className="mt-3 text-base text-slate-300 max-w-2xl">
                Software platforms, web applications, custom builds, and our standalone GameZone
                portal running live on Firebase Hosting.
              </p>
            </div>

            <a
              href={resolvedGamezoneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>Open {gamezoneHostLabel}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {/* Marquee GameZone Feature Card */}
          {featuredGameZone && (
            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="lg:col-span-7 h-[320px] sm:h-[380px] lg:h-auto lg:min-h-[410px] bg-slate-950">
                <Suspense
                  fallback={
                    <ResilientImage
                      src={IMAGE_ASSET_MAP[featuredGameZone.imageKey]?.src || IMAGE_ASSET_MAP.gamezone.src}
                      alt={featuredGameZone.title}
                      className="w-full h-full object-cover"
                    />
                  }
                >
                  <TechHub3DViewport
                    variant="gamezone"
                    fallbackSrc={IMAGE_ASSET_MAP[featuredGameZone.imageKey]?.src || IMAGE_ASSET_MAP.gamezone.src}
                    fallbackAlt={featuredGameZone.title}
                    label="GameZone 3D Arena"
                  />
                </Suspense>
              </div>

              <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono text-slate-400 flex flex-wrap items-center gap-2">
                    <span>Flagship Platform</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredGameZone.category}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {featuredGameZone.title}
                  </h3>

                  <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                    {featuredGameZone.summary}
                  </p>

                  {featuredGameZone.outcomeMetric && (
                    <p className="mt-4 text-xs font-mono text-blue-300">
                      {featuredGameZone.outcomeMetric}
                    </p>
                  )}

                  <p className="mt-3 text-xs text-slate-400">
                    Stack: {featuredGameZone.techStack}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-4">
                  {featuredGameZone.liveUrl && (
                    <a
                      href={featuredGameZone.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-slate-950 bg-white hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Launch Live Site</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                  {featuredGameZone.sourceUrl && (
                    <a
                      href={featuredGameZone.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 py-2"
                    >
                      <span>itch.io Releases</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Secondary Projects Grid */}
          {otherProjects.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {otherProjects.map((project) => {
                const isExternal =
                  project.liveUrl.startsWith('http://') ||
                  project.liveUrl.startsWith('https://');
                return (
                  <article
                    key={project.id}
                    className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] bg-slate-950 border-b border-slate-800 overflow-hidden">
                        <ResilientImage
                          src={
                            IMAGE_ASSET_MAP[project.imageKey]?.src ||
                            IMAGE_ASSET_MAP.coding.src
                          }
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-6">
                        <p className="text-xs font-mono text-slate-400">
                          {project.category} · {project.techStack}
                        </p>
                        <h3 className="mt-2 font-display text-lg font-bold text-white">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                          {project.summary}
                        </p>
                        {project.outcomeMetric && (
                          <p className="mt-3 text-xs font-mono text-blue-300">
                            {project.outcomeMetric}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between gap-4">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-blue-300 transition-colors whitespace-nowrap"
                        >
                          <span>View Project</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-500">Studio Build</span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handleQuickInquire('App / Web / Game Project', project.title)
                        }
                        className="text-xs font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap"
                      >
                        Request Similar Build
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CUSTOM PC BUILDING & COMPUTER SERVICES */}
      <section id="pc-lab" className="bg-white border-b border-slate-200 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <p className="text-xs font-mono font-medium text-blue-700">
                Hardware Engineering · Dabhra
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                Custom PC Building & Computer Services
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                From balanced 1080p/1440p gaming desktops and Unity/Blender workstations to SSD
                upgrades, board diagnostics, and clean OS recovery—assembled and thermal-tested in
                Dabhra.
              </p>

              <div className="mt-6 rounded-xl overflow-hidden border border-slate-200 h-[340px] sm:h-[390px] bg-slate-950">
                <Suspense
                  fallback={
                    <ResilientImage
                      src={IMAGE_ASSET_MAP.custom_pc.src}
                      alt={IMAGE_ASSET_MAP.custom_pc.alt}
                      className="w-full h-full object-cover"
                    />
                  }
                >
                  <TechHub3DViewport
                    variant="custom_pc"
                    fallbackSrc={IMAGE_ASSET_MAP.custom_pc.src}
                    fallbackAlt={IMAGE_ASSET_MAP.custom_pc.alt}
                    label="Custom Workstation PC Rig"
                  />
                </Suspense>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setBuilderOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-lg shadow-blue-700/20 transition-colors min-h-[44px]"
                >
                  <Cpu className="w-4 h-4" aria-hidden="true" />
                  <span>Launch Virtual PC Builder (3D Studio)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickInquire('Custom PC Build', 'Custom PC Build Consultation')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition-colors min-h-[44px]"
                >
                  <span>Request Quote</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              {pcServices.map((service) => (
                <article
                  key={service.id}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono">
                      {service.category} · Turnaround: {service.turnaround}
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {service.priceLabel}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display text-xl font-bold text-slate-950">
                    {service.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {service.summary}
                  </p>

                  {service.deliverables.length > 0 && (
                    <ul className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                      {service.deliverables.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <ShieldCheck
                            className="w-4 h-4 text-blue-700 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleQuickInquire('Custom PC Build', service.title)}
                      className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-4 py-1"
                    >
                      Book This Service
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {settings.adsEnabled && (
        <div className="bg-slate-50 border-b border-slate-200">
          <AdSlot
            slotId={settings.adSlotSecondary}
            positionLabel="PC Lab → About"
            enabled={settings.adsEnabled}
            tone="light"
          />
        </div>
      )}

      {/* ABOUT DABHRA TECH HUB & CREATOR PROFILES */}
      <section id="about" className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-900">
              <ResilientImage
                src={IMAGE_ASSET_MAP.training_hub.src}
                alt={IMAGE_ASSET_MAP.training_hub.alt}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-mono font-medium text-blue-700">
              {settings.brandName} · {settings.locationName}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              {settings.aboutTitle}
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed whitespace-pre-line">
              {settings.aboutDescription}
            </p>

            {/* Social & Platform Profiles */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-900 mb-4">
                Official Channels & Linked Platforms
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 p-3.5 bg-white border border-slate-200 hover:border-blue-700 rounded-lg transition-colors duration-150 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className="w-4 h-4 text-slate-600 group-hover:text-blue-700 shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {social.label}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{social.handle}</p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT, GOOGLE MAP & INQUIRY DESK */}
      <section id="contact" className="bg-white border-t border-slate-200 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-medium text-blue-700">
              Visit or Message Us · Dabhra
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Location, Contact & Admissions Desk
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Drop by our Dabhra studio, call directly, or send an inquiry for courses, software
              development, or custom PC assembly.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Column: Contact Info + Google Map */}
            <div className="lg:col-span-6 space-y-6">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Phone & WhatsApp</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <a
                        href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                        className="text-base font-semibold text-slate-950 hover:text-blue-700 tabular-nums"
                      >
                        {settings.phone}
                      </a>
                      {cleanWhatsappDigits && (
                        <a
                          href={`https://wa.me/${cleanWhatsappDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-blue-700 hover:underline underline-offset-4"
                        >
                          Message on WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-slate-200">
                  <Mail className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Official Email</p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 block text-sm font-semibold text-slate-900 hover:text-blue-700"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3 border-t border-slate-200">
                  <MapPin className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Studio Address & Hours</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-900">{settings.address}</p>
                    <p className="mt-1 text-xs text-slate-500">{settings.hours}</p>
                  </div>
                </div>
              </div>

              {/* Google Map Embed */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4 bg-white">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">Dabhra Studio Map</p>
                    <p className="text-xs text-slate-500">{settings.mapQuery}</p>
                  </div>
                  <a
                    href={
                      settings.mapLink ||
                      `https://maps.google.com/?q=${encodeURIComponent(settings.mapQuery)}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0"
                  >
                    <span>Open Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="h-[300px] w-full bg-slate-200">
                  <iframe
                    title={`Google Map for ${settings.brandName} in ${settings.locationName}`}
                    src={mapEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Validated Lead Capture Form */}
            <div className="lg:col-span-6">
              <form
                id="contact-form"
                onSubmit={handleInquirySubmit}
                className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
              >
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-950">
                    Send an Inquiry
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Ask about upcoming batches in Dabhra, software/game projects, or a custom PC
                    build estimate.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="inq-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      required
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inq-topic"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Topic
                    </label>
                    <select
                      id="inq-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                    >
                      <option value="Course Training">Course Training</option>
                      <option value="Custom PC Build">Custom PC Build</option>
                      <option value="App / Web / Game Project">App / Web / Game Project</option>
                      <option value="Cybersecurity / General">Cybersecurity / General</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-ref"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Specific Course, Service, or Budget (Optional)
                  </label>
                  <input
                    id="inq-ref"
                    type="text"
                    maxLength={120}
                    value={referenceTitle}
                    onChange={(e) => setReferenceTitle(e.target.value)}
                    placeholder="e.g. Game Development Studio / ₹60,000 Editing PC"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inq-message"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="inq-message"
                    rows={4}
                    required
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you want to learn, build, or repair..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700"
                  />
                </div>

                {submitState !== 'idle' && (
                  <div
                    role="status"
                    className={`p-3.5 rounded-lg text-xs font-medium border ${
                      submitState === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    {submitMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors min-h-[44px]"
                >
                  {submitting ? 'Sending Inquiry...' : 'Submit Inquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-white">{settings.brandName}</p>
            <p className="mt-1 text-xs font-mono text-slate-400">
              {settings.domain} · {settings.locationName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <a href="#courses" className="hover:text-white transition-colors">
              Courses
            </a>
            <a href="#projects" className="hover:text-white transition-colors">
              Projects
            </a>
            <a href="#pc-lab" className="hover:text-white transition-colors">
              PC Lab
            </a>
            <a
              href={resolvedGamezoneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GameZone
            </a>
            <button
              type="button"
              onClick={onOpenPortal}
              className="text-slate-300 hover:text-white underline underline-offset-4 transition-colors"
            >
              {isOwnerSignedIn ? 'Open Owner Dashboard' : 'Owner Login'}
            </button>
          </div>
        </div>
      </footer>

      <VirtualPcBuilderStudio open={builderOpen} onClose={() => setBuilderOpen(false)} />
    </main>
  );
}

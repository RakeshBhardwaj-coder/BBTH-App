import type {
  CourseItem,
  ImageAssetKey,
  PcServiceItem,
  ProjectItem,
  SiteSettings,
} from '../types/site';

export const IMAGE_ASSET_MAP: Record<ImageAssetKey, { src: string; alt: string }> = {
  hero: {
    src: '/src/assets/images/hero_tech_studio_1797334871863.jpg',
    alt: 'Bhardwaj Brothers Tech Hub software engineering and custom workstation studio in Dabhra',
  },
  gamezone: {
    src: '/src/assets/images/project_gamezone_1797334872817.jpg',
    alt: 'GameZone indie game showcase displayed on a studio monitor',
  },
  coding: {
    src: '/src/assets/images/track_coding_cyber_1797334872024.jpg',
    alt: 'Mobile app wireframes and cybersecurity terminal diagnostics on a developer workstation',
  },
  custom_pc: {
    src: '/src/assets/images/service_custom_pc_1797334873379.jpg',
    alt: 'Custom-built matte black workstation PC with clean cable management and precision cooling',
  },
  training_hub: {
    src: '/src/assets/images/dabhra_training_hub_1797334873700.jpg',
    alt: 'Bhardwaj Brothers Tech Hub classroom and collaborative computer lab in Dabhra',
  },
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Bhardwaj Brothers Tech Hub',
  domain: 'bbthdabhra.web.app',
  locationName: 'Dabhra, Sakti District, Chhattisgarh',
  heroEyebrow: 'Dabhra · Engineering Academy, Game Studio & PC Lab',
  heroHeadline: 'Learn apps, games, web engineering, cybersecurity, and custom PC builds in Dabhra.',
  heroSubheadline:
    'Hands-on technical mentorship, production software projects, indie games from GameZone, and precision custom computer assembly—all led directly from our Dabhra studio.',
  heroCtaLabel: 'Explore Training Tracks',
  aboutTitle: 'Practical engineering mentorship built in Dabhra.',
  aboutDescription:
    'Bhardwaj Brothers Tech Hub brings full-stack software development, mobile app creation, game engineering, practical cybersecurity, and custom workstation building together under one roof in Dabhra. Students learn by shipping real applications, games published on GameZone and itch.io, and hardened systems instead of memorizing slides. Whether you want to launch a career in code, commission a web or app build, or assemble a balanced gaming and creator PC, every session is guided directly by working builders.',
  phone: '+91 98260 00000',
  whatsapp: '+91 98260 00000',
  email: 'fi35tgamezone@gmail.com',
  address: 'Main Road, Near Bus Stand, Dabhra, District Sakti, Chhattisgarh 495688',
  hours: 'Mon – Sat · 09:30 AM – 07:30 PM',
  mapQuery: 'Dabhra, Sakti, Chhattisgarh 495688',
  mapLink: 'https://maps.google.com/?q=Dabhra,+Chhattisgarh+495688',
  gamezoneUrl: 'https://gamezonedabhara.web.app',
  itchIoUrl: 'https://itch.io',
  youtubeUrl: 'https://youtube.com',
  instagramUrl: 'https://instagram.com',
  githubUrl: 'https://github.com',
  adsEnabled: true,
  adSlotPrimary: '',
  adSlotSecondary: '',
};

export const DEFAULT_COURSES: CourseItem[] = [
  {
    id: 'course-app-dev',
    title: 'Android & Cross-Platform App Development',
    category: 'App Dev',
    duration: '12 Weeks',
    level: 'Beginner to Intermediate',
    mode: 'Offline in Dabhra · Hybrid Live',
    summary:
      'Design, build, and deploy production mobile apps connected to Firebase Authentication, Firestore, and REST APIs.',
    tools: 'React Native · Flutter · Firebase · TypeScript',
    syllabus: [
      'Responsive mobile UI layouts & navigation patterns',
      'State management, local persistence & form validation',
      'Firebase Auth, Cloud Firestore & real-time sync',
      'Play Store packaging, signing & release checklist',
    ],
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'course-game-dev',
    title: '2D & 3D Game Development Studio',
    category: 'Game Dev',
    duration: '14 Weeks',
    level: 'Beginner Friendly',
    mode: 'Offline Lab · Portfolio Track',
    summary:
      'Build playable 2D and 3D games from core physics and enemy AI to UI HUDs, WebGL builds, and itch.io publishing.',
    tools: 'Unity · Godot · C# · Blender · WebGL',
    syllabus: [
      'Player controllers, collision physics & camera feel',
      'Level design, tilemaps, lighting & sound integration',
      'State machines, inventory systems & save files',
      'Optimizing and shipping builds to itch.io & GameZone',
    ],
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'course-web-dev',
    title: 'Full-Stack Website & Web App Engineering',
    category: 'Web Dev',
    duration: '10 Weeks',
    level: 'Beginner to Pro',
    mode: 'Offline in Dabhra · Project-Based',
    summary:
      'Master semantic HTML, modern Tailwind CSS, React, TypeScript, and Firebase hosting to ship fast responsive sites.',
    tools: 'HTML5 · Tailwind CSS · React · TypeScript · Firebase',
    syllabus: [
      'Modern layout architecture, typography & accessibility',
      'Interactive React components, routing & API integration',
      'Database design, authentication & security rules',
      'Custom domain deployment on Firebase Hosting',
    ],
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'course-cybersecurity',
    title: 'Practical Cybersecurity & Network Defense',
    category: 'Cybersecurity',
    duration: '10 Weeks',
    level: 'Intermediate',
    mode: 'Lab Workshops · Ethical Hacking',
    summary:
      'Understand network protocols, Linux fundamentals, web application security testing (OWASP), and system hardening.',
    tools: 'Linux · Wireshark · Nmap · Burp Suite · OWASP',
    syllabus: [
      'TCP/IP networking, DNS, firewalls & packet inspection',
      'Linux command line, permissions & SSH hardening',
      'Web vulnerability testing: XSS, SQLi & auth flaws',
      'Secure coding practices & defensive incident response',
    ],
    featured: false,
    sortOrder: 4,
  },
  {
    id: 'course-pc-hardware',
    title: 'PC Hardware Architecture & Troubleshooting',
    category: 'PC Hardware',
    duration: '6 Weeks',
    level: 'Hands-On Workshop',
    mode: 'Physical Lab in Dabhra',
    summary:
      'Learn component selection, motherboard assembly, airflow planning, BIOS tuning, OS deployment, and board diagnostics.',
    tools: 'PC Assembly · BIOS/UEFI · Thermal Testing · OS Tools',
    syllabus: [
      'CPU, GPU, RAM, VRM & PSU wattage compatibility matching',
      'Clean cable routing, airflow pressure & thermal paste application',
      'BIOS configuration, XMP/EXPO profiles & stress benchmarking',
      'Fault isolation, storage cloning & OS recovery workflows',
    ],
    featured: false,
    sortOrder: 5,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'project-gamezone',
    title: 'GameZone Dabhra Portal',
    category: 'Game',
    summary:
      'Our dedicated web gaming destination and indie release hub featuring original arcade, strategy, and browser-ready titles built at Bhardwaj Brothers Tech Hub.',
    outcomeMetric: 'Separate Live Platform · gamezonedabhara.web.app',
    techStack: 'WebGL · Unity · HTML5 Canvas · Firebase Hosting',
    liveUrl: 'https://gamezonedabhara.web.app',
    sourceUrl: 'https://itch.io',
    imageKey: 'gamezone',
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'project-bbth-platform',
    title: 'Bhardwaj Brothers Tech Hub Web Suite',
    category: 'Web',
    summary:
      'Full-stack academy portal, custom PC inquiry desk, and owner-controlled Firebase CMS engineered for instant live updates from Dabhra.',
    outcomeMetric: 'Real-Time Firestore Sync · bbthdabhra.web.app',
    techStack: 'React · TypeScript · Tailwind CSS · Cloud Firestore',
    liveUrl: 'https://bbthdabhra.web.app',
    sourceUrl: 'https://github.com',
    imageKey: 'coding',
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'project-indie-itch',
    title: 'Original Indie Builds on itch.io',
    category: 'Game',
    summary:
      'Playable prototypes, game-jam entries, and downloadable desktop/web builds crafted during studio sprints and published for community feedback.',
    outcomeMetric: 'Playable Web & PC Releases',
    techStack: 'Godot · Unity · C# · Custom Shaders',
    liveUrl: 'https://itch.io',
    sourceUrl: 'https://gamezonedabhara.web.app',
    imageKey: 'hero',
    featured: false,
    sortOrder: 3,
  },
  {
    id: 'project-workstation-rigs',
    title: 'Dabhra Creator & Dev Workstation Builds',
    category: 'Hardware',
    summary:
      'Custom-specced desktop rigs tuned for game engines, 4K editing, and local software compilation with verified thermal stress logs.',
    outcomeMetric: 'Zero Thermal Throttling Under 100% Load',
    techStack: 'Ryzen / Intel · NVMe Gen4 · Airflow Calibration',
    liveUrl: '#pc-lab',
    sourceUrl: '#contact',
    imageKey: 'custom_pc',
    featured: false,
    sortOrder: 4,
  },
];

export const DEFAULT_PC_SERVICES: PcServiceItem[] = [
  {
    id: 'pc-custom-build',
    title: '01. Custom Gaming & Developer PC Builds',
    category: 'Custom Build',
    priceLabel: 'Tailored to Your Budget',
    summary:
      'End-to-end part selection, compatibility verification, precision assembly, cable routing, BIOS setup, and 2-hour thermal stress testing.',
    deliverables: [
      'Component checklist matched to workload & budget',
      'Clean cable management & optimal case airflow',
      'BIOS update, XMP/EXPO tuning & driver setup',
      'Thermals & benchmark verification report',
    ],
    turnaround: '24 – 48 Hours',
    sortOrder: 1,
  },
  {
    id: 'pc-upgrades',
    title: '02. Performance Upgrades (NVMe, RAM, GPU, Cooling)',
    category: 'Upgrade',
    priceLabel: 'Parts + Service Quote',
    summary:
      'Breathe new life into slow desktops and laptops with zero-data-loss SSD migrations, dual-channel RAM kits, GPU upgrades, and PSU sizing.',
    deliverables: [
      'Bottleneck inspection before buying parts',
      'Full OS & data cloning to NVMe SSD',
      'PSU wattage & PCIe power safety check',
      'Fresh thermal paste & dust deep-clean',
    ],
    turnaround: 'Same Day – 24 Hours',
    sortOrder: 2,
  },
  {
    id: 'pc-diagnostics',
    title: '03. Hardware Diagnostics & System Recovery',
    category: 'Diagnostics',
    priceLabel: 'Transparent Inspection Fee',
    summary:
      'Root-cause troubleshooting for no-POST systems, BSOD crashes, overheating laptops, storage corruption, and Windows/Linux boot failures.',
    deliverables: [
      'Component-level isolation testing',
      'SMART drive health & memory stress scan',
      'Clean OS installation & essential security setup',
      'Clear repair vs. upgrade recommendation',
    ],
    turnaround: 'Same Day',
    sortOrder: 3,
  },
  {
    id: 'pc-networking',
    title: '04. Studio, Office & Lab Network Setup',
    category: 'Networking',
    priceLabel: 'Per-Site Quote',
    summary:
      'Reliable LAN cabling, router/switch hardening, workstation cloning, and local backup setup for schools, offices, and cyber labs in Dabhra.',
    deliverables: [
      'Structured router, switch & Wi-Fi placement',
      'WPA3, DNS filtering & admin hardening',
      'Multi-PC software provisioning',
      'Automated backup & recovery setup',
    ],
    turnaround: '1 – 3 Days',
    sortOrder: 4,
  },
];

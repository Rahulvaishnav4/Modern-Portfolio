export interface ServiceItem {
  id: 'frontend' | 'backend'
  index: string
  title: string
  subtitle: string
  description: string
  accentColor: string
  glowClass: string
  highlights: string[]
  tools: string[]
}

export interface ExperienceItem {
  id: string
  period: string
  role: string
  company: string
  location: string
  summary: string
  achievements: string[]
  stack: string[]
}

export interface CertificationItem {
  id: string
  title: string
  issuer: string
  credentialType: string
  summary: string
  skills: string[]
  /**
   * Drop your certificate image in public/certificates/ and set e.g. '/certificates/mern-au-skill-academy.png'
   */
  imageSrc?: string
}

export interface FlagshipPlanSpec {
  id: 'free' | 'premium'
  name: string
  badge: string
  deliveryChannel: string
  highlights: string[]
}

export interface FlagshipDetails {
  jobFinderFeatures: string[]
  resumeAnalyzerFeatures: string[]
  plans: FlagshipPlanSpec[]
}

export interface ProjectItem {
  id: string
  number: string
  title: string
  role?: string
  category: string
  tagline: string
  description: string
  features: string[]
  tools: string[]
  accentFrom: string
  accentTo: string
  isFlagship?: boolean
  flagshipDetails?: FlagshipDetails
  /**
   * Easy replacement: save screenshot under public/projects/ and set e.g. '/projects/smart-interview-portal.jpg'
   */
  imageSrc?: string
  /** Extra screenshots shown in the project detail popup (e.g. auth screens) */
  gallery?: { src: string; caption: string }[]
  imageLabel: string
  repoUrl?: string
  liveUrl?: string
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Database'
  | 'Core Concepts'
  | 'Developer Tools'

export interface TechItem {
  id: string
  name: string
  shortLabel: string
  category: SkillCategory
  color: string
  textColor: string
  radiusTier: 'lg' | 'md' | 'sm'
  note: string
}

export const SKILL_CATEGORIES: { title: SkillCategory; accent: string; items: string[] }[] = [
  {
    title: 'Programming Languages',
    accent: '#facc15',
    items: ['C', 'C++', 'JavaScript'],
  },
  {
    title: 'Frontend Development',
    accent: '#7d9dbd',
    items: ['HTML5', 'CSS3', 'React.js', 'Responsive Web Design'],
  },
  {
    title: 'Backend Development',
    accent: '#4ade80',
    items: ['Node.js', 'Express.js'],
  },
  {
    title: 'Database',
    accent: '#10b981',
    items: ['MongoDB'],
  },
  {
    title: 'Core Concepts',
    accent: '#a89a86',
    items: ['Data Structures & Algorithms', 'REST APIs', 'Problem Solving'],
  },
  {
    title: 'Developer Tools',
    accent: '#b07a5f',
    items: ['Git', 'GitHub', 'Postman', 'VS Code'],
  },
]

export const PROFILE = {
  firstName: 'Rahul',
  lastName: 'Vaishnav',
  monogram: 'RV',
  handle: 'rahul.dev',
  professionalTitle: 'Full Stack Web Developer | AI Developer',
  email: 'rahulvaishnav2550@gmail.com',
  phone: '+91 7877513368',
  phoneHref: 'tel:+917877513368',
  instagramUrl: 'https://www.instagram.com/webaddicted.in/',
  facebookUrl: 'https://www.facebook.com/webaddicted9/',
  telegramUrl: 'https://t.me/web_addicted9',
  /** Collab / promotion inbox shown on every social profile */
  collabEmail: 'webaddicted9@gmail.com',
  availability: 'Full Stack Web Developer | AI Developer',
  roles: [
    'FULL STACK WEB DEVELOPER',
    'AI DEVELOPER',
    'MERN STACK BUILDER',
  ],
  aboutHeadline: 'Building scalable web applications and AI-powered solutions.',
  aboutParagraphs: [
    'I am a Full Stack Web Developer and AI Developer. I enjoy turning ideas into practical products with clean code, creative UI/UX, and intelligent automation.',
  ],
  // Derived from the data below (PROJECTS / TECH_STACK / SKILL_CATEGORIES) — no invented figures.
  stats: [
    { value: '05', label: 'Featured Projects' },
    { value: '17', label: 'Technical Skills' },
    { value: '06', label: 'Skill Categories' },
  ],
  focusPillars: [
    {
      title: 'Full Stack Web',
      subtitle: 'MERN Stack & REST APIs',
      accent: 'from-cyan-400 to-blue-500',
    },
    {
      title: 'AI Development',
      subtitle: 'Smart Automation & Assistants',
      accent: 'from-purple-400 to-pink-500',
    },
    {
      title: 'Creative UI / UX',
      subtitle: 'Clean & Responsive Interfaces',
      accent: 'from-pink-400 to-cyan-400',
    },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com/rahulvaishnav4', handle: '@rahulvaishnav4' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/rahulvaishnav78', handle: '/in/rahulvaishnav78' },
  ],
}

export interface SocialChannel {
  id: 'instagram' | 'facebook' | 'telegram'
  platform: string
  /** Display name shown on the card */
  title: string
  /** Small line under the title (real profile subtitle) */
  subtitle: string
  href: string
  /** Brand colour / gradient used for the ring, icon chip, top bar and CTA */
  accent: string
  /** Solid accent for small text (readable on the dark card) */
  accentText: string
  /** Darker accent for small text on white cards (light theme) */
  accentTextLight: string
  verified?: boolean
  badgeColor?: string
  /** Headline number, counted up by GSAP when the section scrolls into view */
  count: number
  countFormat: 'k' | 'full'
  countLabel: string
  /** One-line proof point under the headline number */
  detail: string
  bio: string
  cta: string
}

/**
 * Community profiles (Web Addicted) — figures from the live profiles:
 * Instagram 373K followers / 576 posts, Facebook 431K followers,
 * Telegram 39,966 subscribers.
 */
export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'instagram',
    platform: 'Instagram',
    title: '@webaddicted.in',
    subtitle: 'Rahul Vaishnav · 576 posts',
    href: PROFILE.instagramUrl,
    accent: 'linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)',
    accentText: '#f471b5',
    accentTextLight: '#be185d',
    verified: true,
    badgeColor: '#0095f6',
    count: 373,
    countFormat: 'k',
    countLabel: 'followers',
    detail: '64.3L views in the last 30 days',
    bio: 'Helpful coding reels for beginners — web dev, DSA & coding projects.',
    cta: 'Follow',
  },
  {
    id: 'facebook',
    platform: 'Facebook',
    title: 'Web Addicted',
    subtitle: 'Digital creator',
    href: PROFILE.facebookUrl,
    accent: '#1877f2',
    accentText: '#5ea3f7',
    accentTextLight: '#1877f2',
    verified: true,
    badgeColor: '#848b99',
    count: 431,
    countFormat: 'k',
    countLabel: 'followers',
    detail: 'Coding reels on web dev & DSA',
    bio: 'Beginner-friendly coding reels — web dev, DSA & coding projects.',
    cta: 'Follow page',
  },
  {
    id: 'telegram',
    platform: 'Telegram',
    title: 'Webaddicted.in',
    subtitle: 'Public channel',
    href: PROFILE.telegramUrl,
    accent: 'linear-gradient(135deg, #2aabee, #229ed9)',
    accentText: '#4fc3f7',
    accentTextLight: '#0284c7',
    count: 39966,
    countFormat: 'full',
    countLabel: 'subscribers',
    detail: 'Resources, updates & collabs',
    bio: 'Web and app dreams? Message me — let’s make them real.',
    cta: 'Join channel',
  },
]

export const SERVICES: ServiceItem[] = [
  {
    id: 'frontend',
    index: '01',
    title: 'FRONTEND & INTERACTIVE UI',
    subtitle: 'Responsive Web & Modern Interfaces',
    description:
      'Crafting clean, responsive user interfaces with React.js, HTML5, CSS3, and modern JavaScript that adapt smoothly across desktop and mobile screens.',
    accentColor: '#7d9dbd',
    glowClass: 'from-white/[0.05] via-transparent to-transparent',
    highlights: [
      'Component-driven React.js interfaces',
      'Mobile-first responsive layouts & clean UX',
      'Fetch API integration & client-side validation',
    ],
    tools: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Responsive Web Design'],
  },
  {
    id: 'backend',
    index: '02',
    title: 'BACKEND, APIs & AI SOLUTIONS',
    subtitle: 'Node.js, MongoDB & Intelligent Workflows',
    description:
      'Engineering structured REST APIs, database integrations, authentication flows, and AI-assisted features using Node.js, Express.js, and MongoDB.',
    accentColor: '#b07a5f',
    glowClass: 'from-white/[0.05] via-transparent to-transparent',
    highlights: [
      'RESTful APIs with Node.js & Express.js',
      'MongoDB & Mongoose schema integration',
      'AI-powered job & resume workflows',
    ],
    tools: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Git', 'Postman'],
  },
]

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'digital-hammerr',
    period: 'Dec 2026 – Present',
    role: 'AI Tools & Web Development Intern',
    company: 'Digital Hammerr',
    location: 'Udaipur, Rajasthan',
    summary:
      'Currently interning at Digital Hammerr, Udaipur — learning and applying AI tools, web development, automation, and digital marketing through practical, hands-on project work.',
    achievements: [
      'Learning and applying AI tools — Gemini and Claude AI — on practical projects.',
      'Building web projects and automation workflows using VS Code and WordPress.',
      'Exploring digital marketing alongside AI and web development project work.',
    ],
    stack: ['Gemini', 'Claude AI', 'VS Code', 'WordPress', 'Automation', 'Digital Marketing'],
  },
  {
    id: 'au-skill-academy',
    period: 'May 2026 – August 2026',
    role: 'MERN Stack Developer Trainee',
    company: 'AU Skill Academy',
    location: 'Jaipur, Rajasthan',
    summary:
      'Completed full-stack web development training through an offline classroom-based program focused on real-world MERN application engineering.',
    achievements: [
      'Developed responsive web applications using HTML, CSS, JavaScript, and React.js.',
      'Implemented backend functionality using Node.js and Express.js.',
      'Worked with REST APIs, MongoDB, and database integration.',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
  },
]

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-mern',
    title: 'Full Stack Web Development (MERN Stack)',
    issuer: 'AU Skill Academy, Jaipur',
    credentialType: 'Offline Classroom Training Certification',
    summary:
      'Verified practical training covering responsive frontend interfaces, React.js components, Node.js & Express.js backend services, REST APIs, and MongoDB database integration.',
    skills: ['HTML5 & CSS3', 'JavaScript', 'React.js', 'Node.js', 'Express.js', 'MongoDB'],
    imageSrc: '/certificates/mern-certificate.jpg',
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'webaddicted-ai',
    number: '05',
    title: 'WebAddicted AI',
    category: 'Flagship AI Career Platform',
    tagline: 'AI-powered career assistance platform for job discovery & resume optimization',
    description:
      'An AI-powered career assistance platform designed to help users discover relevant job opportunities and improve their resumes through intelligent matching, ATS analysis, and automated alerts.',
    features: [
      'AI Job Finder with personalized recommendations, filtering, and matching',
      'AI Resume Analyzer with ATS score analysis and missing skills detection',
      'Subscription System with distinct Free and Premium notification modes',
      'Automated job alerts via Email (Free) and WhatsApp (Premium)',
    ],
    tools: ['AI Job Finder', 'AI Resume Analyzer', 'ATS Analysis', 'Subscription Modes', 'Email & WhatsApp Alerts'],
    accentFrom: '#7d9dbd',
    accentTo: '#b07a5f',
    isFlagship: true,
    imageLabel: 'WebAddicted AI — Platform Preview Slot (16:9)',
    imageSrc: '/projects/webaddicted-ai.jpg',
    flagshipDetails: {
      jobFinderFeatures: [
        'AI-powered job discovery',
        'Personalized job recommendations',
        'Job filtering and matching',
        'Automated job notifications',
      ],
      resumeAnalyzerFeatures: [
        'ATS score analysis',
        'Resume enhancement suggestions',
        'Missing information and skills identification',
        'Resume quality analysis',
        'Job-related resume filtering',
        'Improvement recommendations',
      ],
      plans: [
        {
          id: 'free',
          name: 'Free Plan',
          badge: 'Standard Access',
          deliveryChannel: 'Email Notifications',
          highlights: [
            'Discover up to 5 jobs daily',
            'Job notifications delivered through email',
            'Core AI job discovery experience',
          ],
        },
        {
          id: 'premium',
          name: 'Premium Plan',
          badge: 'Full AI Access',
          deliveryChannel: 'WhatsApp Notifications',
          highlights: [
            'Unlimited job notifications',
            'Direct WhatsApp job notifications',
            'Premium job discovery experience',
          ],
        },
      ],
    },
    repoUrl: 'https://github.com/Rahulvaishnav4/GrowthIdea',
  },
  {
    id: 'smart-interview-portal',
    number: '01',
    title: 'Smart Interview Portal',
    role: 'Team Lead',
    category: 'Full Stack Web Platform',
    tagline: 'Organized interview preparation portal with authentication & query management',
    description:
      'A responsive interview preparation portal designed to provide users with an organized platform for interview-related queries and interactions. It brings together Aptitude and Technical practice, placement Resources, and a personal Dashboard in one place.',
    features: [
      'Secure user authentication and login (login & sign-up)',
      'Aptitude, Technical and Resources sections with a personal dashboard',
      'Query submission and management system',
      'MongoDB database integration',
      'Backend APIs using Node.js and Express.js',
      'Responsive frontend layout',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
    accentFrom: '#7d9dbd',
    accentTo: '#8a7f72',
    imageLabel: 'Smart Interview Portal — Preview Slot (16:9)',
    imageSrc: '/projects/smart-interview-portal.jpg',
    gallery: [
      {
        src: '/projects/smart-interview-auth-signin.jpg',
        caption: 'Login / sign-up authentication — sign-in view',
      },
      {
        src: '/projects/smart-interview-auth.jpg',
        caption: 'Login / sign-up authentication — create account view',
      },
    ],
    repoUrl: 'https://github.com/Rahulvaishnav4/Smart-Interview-portal-website',
  },
  {
    id: 'personal-portfolio',
    number: '02',
    title: 'Personal Portfolio',
    category: 'Full Stack Web Application',
    tagline: 'Responsive personal showcase connected to a live REST API & MongoDB',
    description:
      'A responsive personal portfolio website showcasing development skills and projects with full-stack contact submission handling.',
    features: [
      'Responsive website design',
      'REST API for contact form submissions',
      'MongoDB and Mongoose integration',
      'Fetch API integration',
      'Form validation and error handling',
    ],
    tools: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
    accentFrom: '#8a7f72',
    accentTo: '#7d9dbd',
    imageLabel: 'Personal Portfolio — Preview Slot (16:9)',
    imageSrc: '/projects/personal-portfolio.jpg',
    repoUrl: 'https://github.com/Rahulvaishnav4/Modern-Portfolio',
  },
  {
    id: 'personal-ai-assistant',
    number: '03',
    title: 'Personal AI Assistant',
    category: 'AI Interactive Project',
    tagline: 'Interactive assistant interface supporting voice & command-based workflows',
    description:
      'An interactive personal AI assistant project designed to provide an intelligent assistant experience through a responsive, command-driven interface.',
    features: [
      'Interactive AI assistant interface',
      'Command-based assistant functionality',
      'Conversational interaction experience',
    ],
    tools: ['AI Assistant', 'Command Interface', 'Interactive UI'],
    accentFrom: '#b07a5f',
    accentTo: '#8a7f72',
    imageLabel: 'Personal AI Assistant — Preview Slot (16:9)',
    imageSrc: '/projects/personal-ai-assistant.jpg',
    repoUrl: 'https://github.com/Rahulvaishnav4/Chatbot-AI-assistant',
  },
  {
    id: 'quiz-application',
    number: '04',
    title: 'Quiz Application',
    category: 'Interactive Web App',
    tagline: 'Engaging question-and-answer experience with navigation & results',
    description:
      'An interactive quiz application designed to provide users with an engaging question-and-answer experience.',
    features: [
      'Interactive quiz interface',
      'Question navigation flow',
      'Answer selection and results functionality',
    ],
    tools: ['Quiz Interface', 'Question Navigation', 'Results Evaluation'],
    accentFrom: '#7d9dbd',
    accentTo: '#b07a5f',
    imageLabel: 'Quiz Application — Preview Slot (16:9)',
    imageSrc: '/projects/quiz-application.jpg',
    repoUrl: 'https://github.com/Rahulvaishnav4/Quiz-app',
  },
]

export const TECH_STACK: TechItem[] = [
  {
    id: 'c',
    name: 'C',
    shortLabel: 'C',
    category: 'Programming Languages',
    color: '#3b82f6',
    textColor: '#ffffff',
    radiusTier: 'md',
    note: 'Structured programming & memory fundamentals',
  },
  {
    id: 'cpp',
    name: 'C++',
    shortLabel: 'C++',
    category: 'Programming Languages',
    color: '#2563eb',
    textColor: '#ffffff',
    radiusTier: 'lg',
    note: 'Object-oriented logic & DSA problem solving',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortLabel: 'JS',
    category: 'Programming Languages',
    color: '#facc15',
    textColor: '#111827',
    radiusTier: 'lg',
    note: 'Dynamic frontend logic, Fetch API & Node.js runtime',
  },
  {
    id: 'html5',
    name: 'HTML5',
    shortLabel: 'HTML',
    category: 'Frontend Development',
    color: '#f97316',
    textColor: '#ffffff',
    radiusTier: 'md',
    note: 'Semantic markup & accessible document structure',
  },
  {
    id: 'css3',
    name: 'CSS3',
    shortLabel: 'CSS',
    category: 'Frontend Development',
    color: '#0ea5e9',
    textColor: '#ffffff',
    radiusTier: 'md',
    note: 'Modern layouts, Flexbox, Grid & fluid animations',
  },
  {
    id: 'react',
    name: 'React.js',
    shortLabel: 'React',
    category: 'Frontend Development',
    color: '#7d9dbd',
    textColor: '#082f49',
    radiusTier: 'lg',
    note: 'Reusable component architecture & interactive UIs',
  },
  {
    id: 'rwd',
    name: 'Responsive Web Design',
    shortLabel: 'RWD',
    category: 'Frontend Development',
    color: '#7d9dbd',
    textColor: '#082f49',
    radiusTier: 'sm',
    note: 'Mobile-first layouts across viewports',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    shortLabel: 'NODE',
    category: 'Backend Development',
    color: '#4ade80',
    textColor: '#052e16',
    radiusTier: 'lg',
    note: 'Server-side JavaScript & asynchronous backend services',
  },
  {
    id: 'expressjs',
    name: 'Express.js',
    shortLabel: 'EXP',
    category: 'Backend Development',
    color: '#1e293b',
    textColor: '#ffffff',
    radiusTier: 'md',
    note: 'Routing, middleware, authentication & REST APIs',
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    shortLabel: 'MDB',
    category: 'Database',
    color: '#10b981',
    textColor: '#ffffff',
    radiusTier: 'lg',
    note: 'NoSQL document modeling & Mongoose integration',
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    shortLabel: 'DSA',
    category: 'Core Concepts',
    color: '#8a7f72',
    textColor: '#ffffff',
    radiusTier: 'md',
    note: 'Algorithmic efficiency & structured problem solving',
  },
  {
    id: 'rest-api',
    name: 'REST APIs',
    shortLabel: 'REST',
    category: 'Core Concepts',
    color: '#a89a86',
    textColor: '#1e1b4b',
    radiusTier: 'md',
    note: 'CRUD endpoints, status handling & JSON contracts',
  },
  {
    id: 'problem-solving',
    name: 'Problem Solving',
    shortLabel: 'LOGIC',
    category: 'Core Concepts',
    color: '#8a7f72',
    textColor: '#ffffff',
    radiusTier: 'sm',
    note: 'Analytical debugging & practical solution design',
  },
  {
    id: 'git',
    name: 'Git',
    shortLabel: 'GIT',
    category: 'Developer Tools',
    color: '#ea580c',
    textColor: '#ffffff',
    radiusTier: 'sm',
    note: 'Branching, commits & version control workflows',
  },
  {
    id: 'github',
    name: 'GitHub',
    shortLabel: 'GH',
    category: 'Developer Tools',
    color: '#0f172a',
    textColor: '#ffffff',
    radiusTier: 'md',
    note: 'Repository hosting, collaboration & code management',
  },
  {
    id: 'postman',
    name: 'Postman',
    shortLabel: 'API',
    category: 'Developer Tools',
    color: '#fb923c',
    textColor: '#1c1917',
    radiusTier: 'sm',
    note: 'Endpoint verification, payload testing & debugging',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    shortLabel: 'VSC',
    category: 'Developer Tools',
    color: '#0284c7',
    textColor: '#ffffff',
    radiusTier: 'sm',
    note: 'Primary development environment & workflow tooling',
  },
]

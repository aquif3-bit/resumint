export const EMPTY_RESUME = {
  id: 'default-resume',
  versionName: 'My Primary Resume',
  fullName: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  portfolio: '',
  coverLetter: {
    recipientName: 'Hiring Manager',
    companyName: '',
    roleTitle: '',
    body: '',
  },
  sections: [
    {
      id: 'sec-summary',
      type: 'summary',
      title: 'Professional Summary',
      hidden: false,
      content: '',
    },
    {
      id: 'sec-experience',
      type: 'experience',
      title: 'Work Experience',
      hidden: false,
      items: [],
    },
    {
      id: 'sec-education',
      type: 'education',
      title: 'Education',
      hidden: false,
      items: [],
    },
    {
      id: 'sec-skills',
      type: 'skills',
      title: 'Skills',
      hidden: false,
      items: [],
    },
    {
      id: 'sec-projects',
      type: 'projects',
      title: 'Projects',
      hidden: false,
      items: [],
    },
    {
      id: 'sec-certifications',
      type: 'certifications',
      title: 'Certifications',
      hidden: true,
      items: [],
    },
    {
      id: 'sec-languages',
      type: 'languages',
      title: 'Languages',
      hidden: true,
      items: [],
    },
  ],
};

export const SAMPLE_EXPERIENCED_RESUME = {
  id: 'sample-pro',
  versionName: 'Senior Product & Frontend Engineer',
  fullName: 'Aarav Mehta',
  title: 'Senior Full-Stack & Frontend Engineer',
  email: 'aarav.mehta@resumint.dev',
  phone: '+91 98204 51120',
  location: 'Bengaluru, India',
  linkedin: 'linkedin.com/in/aaravmehta',
  portfolio: 'github.com/aaravmehta',
  coverLetter: {
    recipientName: 'Engineering Hiring Team',
    companyName: 'Razorpay / Vercel Partner Studio',
    roleTitle: 'Senior Frontend Engineer',
    body: 'I am excited to apply for the Senior Frontend Engineer role. Over the past 5 years, I have architected high-throughput React and TypeScript web applications serving 2M+ monthly active users, improving Core Web Vitals by 42% and cutting checkout drop-offs by 18%. I would love to bring this performance-first product mindset to your engineering team.',
  },
  sections: [
    {
      id: 'sec-summary',
      type: 'summary',
      title: 'Professional Summary',
      hidden: false,
      content:
        'Product-minded Senior Frontend Engineer with 5+ years of experience building fast, accessible React, TypeScript, and Next.js applications at scale. Proven track record of cutting page load latency by 42%, boosting checkout conversion by 18%, and mentoring squads of 6 engineers.',
    },
    {
      id: 'sec-experience',
      type: 'experience',
      title: 'Work Experience',
      hidden: false,
      items: [
        {
          id: 'exp-1',
          role: 'Senior Frontend Engineer',
          company: 'FinStack Technologies',
          location: 'Bengaluru, India',
          startDate: '03/2023',
          endDate: 'Present',
          bullets: [
            'Architected a modular React & TypeScript design system adopted across 8 product squads, reducing UI development time by 35%.',
            'Optimized bundle splitting and edge caching in Next.js, improving Largest Contentful Paint (LCP) by 42% for 2.1M monthly users.',
            'Redesigned the 3-step UPI & card checkout flow, lifting mobile conversion rates by 18% and saving $240K in annual support overhead.',
          ],
        },
        {
          id: 'exp-2',
          role: 'Software Engineer (Frontend)',
          company: 'CloudPulse Labs',
          location: 'Pune, India',
          startDate: '07/2020',
          endDate: '02/2023',
          bullets: [
            'Built real-time analytics dashboards using React, Tailwind CSS, and WebSockets handling 15,000+ live events per minute.',
            'Automated end-to-end Playwright regression suites, cutting production UI hotfixes by 60% across 24 bi-weekly releases.',
          ],
        },
      ],
    },
    {
      id: 'sec-education',
      type: 'education',
      title: 'Education',
      hidden: false,
      items: [
        {
          id: 'edu-1',
          degree: 'B.Tech in Computer Science & Engineering',
          school: 'National Institute of Technology (NIT) Surathkal',
          startDate: '08/2016',
          endDate: '05/2020',
          bullets: ['CGPA: 8.9 / 10.0 — Dean’s Merit List'],
        },
      ],
    },
    {
      id: 'sec-skills',
      type: 'skills',
      title: 'Skills',
      hidden: false,
      items: [
        'React',
        'TypeScript',
        'Next.js',
        'Tailwind CSS',
        'JavaScript (ES6+)',
        'Node.js',
        'GraphQL',
        'Core Web Vitals',
        'Playwright',
        'CI/CD',
        'Design Systems',
        'Accessibility (WCAG)',
      ],
    },
    {
      id: 'sec-projects',
      type: 'projects',
      title: 'Projects',
      hidden: false,
      items: [
        {
          id: 'proj-1',
          name: 'MintMetrics Open-Source Profiler',
          issuer: 'GitHub (1.4k Stars)',
          startDate: '01/2024',
          endDate: 'Present',
          bullets: [
            'Built a zero-dependency Web Vitals telemetry package under 3KB gzipped used by 120+ production web apps.',
          ],
        },
      ],
    },
    {
      id: 'sec-certifications',
      type: 'certifications',
      title: 'Certifications',
      hidden: false,
      items: [
        {
          id: 'cert-1',
          name: 'AWS Certified Developer — Associate',
          issuer: 'Amazon Web Services',
          startDate: '11/2023',
          endDate: '11/2026',
          bullets: [],
        },
      ],
    },
    {
      id: 'sec-languages',
      type: 'languages',
      title: 'Languages',
      hidden: true,
      items: ['English (Fluent)', 'Hindi (Native)'],
    },
  ],
};

export const SAMPLE_FRESHER_RESUME = {
  id: 'sample-fresher',
  versionName: 'Fresher Graduate Resume',
  fullName: 'Priya Nair',
  title: 'Junior Operations & Customer Success Associate',
  email: 'priya.nair@email.com',
  phone: '+91 97450 88210',
  location: 'Kochi, Kerala',
  linkedin: 'linkedin.com/in/priyanair-grad',
  portfolio: '',
  coverLetter: {
    recipientName: 'Hiring Team',
    companyName: '',
    roleTitle: 'Customer Success Associate',
    body: 'As a recent B.Com graduate with hands-on experience coordinating college events and supporting daily customer billing at our family retail store, I bring strong MS Excel skills, clear communication, and a fast-learning attitude.',
  },
  sections: [
    {
      id: 'sec-summary',
      type: 'summary',
      title: 'Professional Summary',
      hidden: false,
      content:
        'Detail-oriented B.Com graduate seeking an entry-level Customer Support or Operations Associate role. Proven ability to manage customer inquiries, organize inventory data in MS Excel, and coordinate campus events serving 400+ attendees.',
    },
    {
      id: 'sec-education',
      type: 'education',
      title: 'Education',
      hidden: false,
      items: [
        {
          id: 'edu-f1',
          degree: 'Bachelor of Commerce (B.Com) — Computer Applications',
          school: 'Mahatma Gandhi University, Kochi',
          startDate: '06/2022',
          endDate: '05/2025',
          bullets: ['First Class with Distinction (82% aggregate)'],
        },
        {
          id: 'edu-f2',
          degree: 'Higher Secondary (12th Pass — Commerce)',
          school: 'St. Teresa’s Higher Secondary School',
          startDate: '06/2020',
          endDate: '04/2022',
          bullets: ['Scored 91% in Accountancy & Business Studies'],
        },
      ],
    },
    {
      id: 'sec-projects',
      type: 'projects',
      title: 'Projects',
      hidden: false,
      items: [
        {
          id: 'proj-f1',
          name: 'Retail Inventory & Billing Operations Helper',
          issuer: 'Family Retail Store & Campus Fest',
          startDate: '01/2024',
          endDate: '04/2025',
          bullets: [
            'Organized daily stock tracking in MS Excel for 350+ SKU items, reducing billing discrepancies by 30%.',
            'Assisted 40+ walk-in customers daily with product selection, UPI billing, and order follow-ups.',
            'Coordinated registration and seating logistics for 400+ students at the Annual Commerce Fest.',
          ],
        },
      ],
    },
    {
      id: 'sec-skills',
      type: 'skills',
      title: 'Skills',
      hidden: false,
      items: [
        'MS Excel',
        'Customer Service',
        'Communication',
        'Data Entry',
        'Fast Learner',
        'Time Management',
        'Canva',
        'Problem Solving',
      ],
    },
    {
      id: 'sec-certifications',
      type: 'certifications',
      title: 'Certifications',
      hidden: false,
      items: [
        {
          id: 'cert-f1',
          name: 'Google Career Certificate — Digital Customer Support',
          issuer: 'Coursera / Online Learning',
          startDate: '02/2025',
          endDate: '03/2025',
          bullets: [],
        },
      ],
    },
  ],
};

export const MESSY_RESUME_SAMPLE = `ROHAN SHARMA
rohansharma99@gmail.com | 9811223344 | Delhi

ABOUT ME & MY JOURNEY
Hardworking professional looking for a challenging role in a reputed organization where I can utilize my skills for company growth.

WHERE I WORKED
Software Developer at TechNova Pvt Ltd (2022 - Present)
- Worked on React frontend and fixed bugs
- Helped team members with API integration
- Attended daily standup meetings

Junior Developer - WebCraft ('20 - 06/2022)
- Made websites using HTML CSS and JS
- Handled client feedback

MY EDUCATION
B.Tech IT, Guru Gobind Singh Indraprastha University, 2020

THINGS I KNOW
React, JavaScript, HTML, CSS, Git, Communication, Teamwork`;

export const SAMPLE_JOB_DESCRIPTION = `We are hiring a Senior Frontend Engineer to build fast, accessible web applications using React, TypeScript, Next.js, and Tailwind CSS.
Responsibilities:
- Architect reusable Design Systems and component libraries for product teams.
- Optimize Core Web Vitals (LCP, CLS), bundle size, and edge caching for millions of users.
- Collaborate with product managers and backend engineers on GraphQL / REST APIs.
- Write automated end-to-end tests with Playwright and maintain CI/CD pipelines.
Qualifications:
- 3+ years of experience with React, TypeScript, JavaScript, and modern CSS.
- Strong track record of measurable performance improvements and accessibility (WCAG).`;

export const BULLET_SUGGESTIONS = {
  engineering: [
    {
      label: 'Performance Optimization',
      text: 'Optimized [feature/page] rendering and caching, reducing load time by [35%] for [100K+] monthly users.',
    },
    {
      label: 'Architecture / Reuse',
      text: 'Built a reusable [React/TypeScript] component library adopted across [5] squads, cutting delivery time by [30%].',
    },
    {
      label: 'Reliability & Testing',
      text: 'Automated end-to-end test coverage to [90%], reducing production defects by [45%] across bi-weekly releases.',
    },
  ],
  business: [
    {
      label: 'Revenue / Conversion Lift',
      text: 'Redesigned the customer onboarding flow, increasing conversion rate by [22%] and generating [$50K] in new revenue.',
    },
    {
      label: 'Process Efficiency',
      text: 'Streamlined weekly reporting workflows in [MS Excel/SQL], saving [8 hours/week] for a team of [12].',
    },
    {
      label: 'Stakeholder Delivery',
      text: 'Led cross-functional launch of [Project Name] ahead of schedule, achieving [98%] on-time milestone delivery.',
    },
  ],
  fresher: [
    {
      label: 'Customer Support / Retail',
      text: 'Assisted [35+] customers daily with inquiries and billing, maintaining a [96%] positive feedback score.',
    },
    {
      label: 'Campus / Event Coordination',
      text: 'Coordinated logistics and registrations for [300+] attendees at [College Event], completing setup [2 hours] ahead of schedule.',
    },
    {
      label: 'Academic / Self-Project',
      text: 'Built and deployed [Project Name] using [Tech/Tool], improving task completion speed by [40%] during user testing.',
    },
  ],
};

export const METRIC_TEMPLATE =
  'Spearheaded [Project/Initiative] using [Tool/Skill], resulting in a [25%] improvement in [Key Metric] within [3 months].';

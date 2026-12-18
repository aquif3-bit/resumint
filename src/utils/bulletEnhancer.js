// Client-side Bullet Point Enhancer hook (with optional LLM API endpoint hook)
// Upgrades weak/passive bullet lines into high-impact, quantified ATS bullets.

const ACTION_VERBS = [
  'Spearheaded',
  'Architected',
  'Engineered',
  'Streamlined',
  'Accelerated',
  'Delivered',
  'Optimized',
  'Orchestrated',
];

export function enhanceBulletText(rawBullet, index = 0) {
  const clean = (rawBullet || '').trim().replace(/^[-•*]\s*/, '');
  if (!clean) {
    return 'Streamlined daily team workflows using structured tracking, improving turnaround speed by 25%.';
  }

  let upgraded = clean;

  // Replace weak starter phrases with crisp action verbs
  const weakStarts = [
    /^(worked on|helped with|helped|assisted with|made|did|handled|responsible for|attended)\s+/i,
  ];
  const verb = ACTION_VERBS[index % ACTION_VERBS.length];
  for (const re of weakStarts) {
    if (re.test(upgraded)) {
      upgraded = upgraded.replace(re, `${verb} `);
      break;
    }
  }

  // Capitalize first letter
  upgraded = upgraded.charAt(0).toUpperCase() + upgraded.slice(1);

  // Append measurable impact prompt if no numbers/metrics exist yet
  if (!/\d+%?|\$|\₹|x\b/i.test(upgraded)) {
    upgraded = upgraded.replace(/\.$/, '') + ', achieving a [25%] improvement in efficiency and [100%] on-time delivery.';
  } else if (!upgraded.endsWith('.')) {
    upgraded += '.';
  }

  return upgraded;
}

/**
 * Converts Step 0 Fresher Guided Builder answers into a polished, ATS-ready Fresher Resume
 */
export function buildFresherResumeFromAnswers(answers) {
  const {
    fullName = '',
    location = '',
    email = '',
    phone = '',
    educationLevel = 'Graduate',
    schoolName = '',
    stream = '',
    passingYear = '',
    marks = '',
    informalWork = [],
    informalDetails = '',
    skills = [],
    targetRole = '',
  } = answers;

  const cleanYear = (passingYear || '').trim();
  const endDate = /^\d{4}$/.test(cleanYear) ? `05/${cleanYear}` : cleanYear || '05/2025';
  const startDate = /^\d{4}$/.test(cleanYear)
    ? `06/${Math.max(2005, parseInt(cleanYear, 10) - 3)}`
    : '';

  const roleTitle = targetRole.trim() || 'Entry-Level Associate';
  const topSkills = skills.slice(0, 4).join(', ') || 'communication, organization, and fast learning';

  const summary = `Motivated ${educationLevel} (${stream || 'General Studies'}) seeking an entry-level ${roleTitle} opportunity. Skilled in ${topSkills}, with a strong work ethic and proven readiness to contribute reliably from day one.`;

  const activityBullets = [];
  if (informalWork.includes('School/College Projects')) {
    activityBullets.push(
      'Completed academic team projects on schedule, presenting clear documentation and collaborating across 4+ peers.'
    );
  }
  if (informalWork.includes('Helped in Family Shop/Business')) {
    activityBullets.push(
      'Supported daily customer service, inventory organization, and cash/UPI billing for 30+ walk-in customers daily.'
    );
  }
  if (informalWork.includes('Volunteered at Events')) {
    activityBullets.push(
      'Coordinated registrations, guest guidance, and logistics for 200+ attendees during local and campus events.'
    );
  }
  if (informalWork.includes('Online Courses/YouTube Learning')) {
    activityBullets.push(
      `Self-trained through structured online modules in ${skills.slice(0, 2).join(' and ') || 'digital productivity'}, applying concepts to practical exercises.`
    );
  }
  if (informalWork.includes('Freelance/Side Hustle')) {
    activityBullets.push(
      'Delivered independent freelance tasks directly for clients with 100% on-time turnaround and clear communication.'
    );
  }
  if (informalDetails && informalDetails.trim()) {
    activityBullets.unshift(informalDetails.trim().endsWith('.') ? informalDetails.trim() : `${informalDetails.trim()}.`);
  }

  const sections = [
    {
      id: 'sec-summary',
      type: 'summary',
      title: 'Professional Summary',
      hidden: false,
      content: summary,
    },
    {
      id: 'sec-education',
      type: 'education',
      title: 'Education',
      hidden: false,
      items: [
        {
          id: 'edu-guided-1',
          degree: stream ? `${educationLevel} — ${stream}` : educationLevel,
          school: schoolName || 'School / College',
          startDate,
          endDate,
          bullets: marks ? [`Result / CGPA: ${marks}`] : [],
        },
      ],
    },
  ];

  if (activityBullets.length > 0) {
    sections.push({
      id: 'sec-projects',
      type: 'projects',
      title: 'Projects',
      hidden: false,
      items: [
        {
          id: 'proj-guided-1',
          name: 'Hands-On Activities & Practical Experience',
          issuer: informalWork.filter((w) => !w.startsWith('None yet')).join(' • ') || 'Practical Initiatives',
          startDate: startDate || '01/2024',
          endDate,
          bullets: activityBullets,
        },
      ],
    });
  } else {
    sections.push({
      id: 'sec-projects',
      type: 'projects',
      title: 'Key Projects',
      hidden: false,
      items: [
        {
          id: 'proj-guided-strengths',
          name: 'Core Strengths & Readiness',
          issuer: 'First-Time Job Seeker',
          startDate: '01/2025',
          endDate: 'Present',
          bullets: [
            `Prepared for ${roleTitle} responsibilities with hands-on practice in ${topSkills}.`,
            'Committed to punctuality, clear customer/team communication, and rapid onboarding.',
          ],
        },
      ],
    });
  }

  sections.push({
    id: 'sec-skills',
    type: 'skills',
    title: 'Skills',
    hidden: false,
    items: skills.length > 0 ? skills : ['Communication', 'Fast Learner', 'Time Management', 'Teamwork'],
  });

  return {
    id: `fresher-${Date.now()}`,
    versionName: `${fullName || 'Fresher'} — ${roleTitle}`,
    fullName: fullName.trim(),
    title: roleTitle,
    email: email.trim(),
    phone: phone.trim(),
    location: location.trim(),
    linkedin: '',
    portfolio: '',
    coverLetter: {
      recipientName: 'Hiring Manager',
      companyName: '',
      roleTitle,
      body: summary,
    },
    sections,
  };
}

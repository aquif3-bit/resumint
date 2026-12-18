import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
import { ATS_ENGINE } from './atsEngine';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Extract raw text cleanly in the browser from .pdf, .docx, or .txt
 */
export async function extractTextFromFile(file) {
  const name = (file.name || '').toLowerCase();
  if (name.endsWith('.txt') || file.type === 'text/plain') {
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read text file.'));
      reader.readAsText(file);
    });
  }

  if (name.endsWith('.docx') || file.type.includes('wordprocessingml')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value || '';
  }

  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const lines = [];
      let lastY = null;
      for (const item of textContent.items) {
        const y = item.transform ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          lines.push('\n');
        }
        lines.push(item.str);
        if (item.hasEOL) lines.push('\n');
        lastY = y;
      }
      pages.push(lines.join(' ').replace(/ +\n/g, '\n').replace(/\n +/g, '\n'));
    }
    return pages.join('\n\n');
  }

  throw new Error('Unsupported file format. Please upload a .pdf, .docx, or .txt file.');
}

const HEADING_ALIASES = {
  summary: ['summary', 'professional summary', 'profile', 'about me', 'about me & my journey', 'objective', 'career objective', 'executive summary'],
  experience: ['experience', 'work experience', 'professional experience', 'employment history', 'where i worked', 'career history', 'work history'],
  education: ['education', 'academic background', 'my education', 'qualifications', 'academic qualifications'],
  skills: ['skills', 'technical skills', 'core competencies', 'things i know', 'key skills', 'technologies', 'expertise'],
  projects: ['projects', 'key projects', 'academic projects', 'personal projects'],
  certifications: ['certifications', 'licenses & certifications', 'licenses', 'certificates'],
  languages: ['languages', 'spoken languages'],
};

function detectHeading(line) {
  const clean = line.trim().replace(/[:\-_]+$/, '').toLowerCase();
  if (!clean || clean.length > 48) return null;
  for (const [type, aliases] of Object.entries(HEADING_ALIASES)) {
    if (aliases.includes(clean)) {
      return { type, originalTitle: line.trim().replace(/[:]+$/, '') };
    }
  }
  return null;
}

function parseDateRange(text) {
  const rangeMatch = text.match(
    /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|(?:0?[1-9]|1[0-2])\/\d{4}|'\d{2}|\d{4})\s*(?:-|–|—|to)\s*(Present|Current|Now|Ongoing|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}|(?:0?[1-9]|1[0-2])\/\d{4}|'\d{2}|\d{4})/i
  );
  if (!rangeMatch) return null;
  return { startDate: rangeMatch[1].trim(), endDate: rangeMatch[2].trim(), fullMatch: rangeMatch[0] };
}

/**
 * Smart client-side parser that converts raw resume text into ResuMint structured state
 * AND identifies what broke in the original document for Before vs. After comparison.
 */
export function parseResumeText(rawText) {
  const text = (rawText || '').replace(/\r\n/g, '\n').trim();
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // Extract contact details
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/);
  const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const githubOrPortfolioMatch = text.match(/(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[a-zA-Z0-9_-]+|[a-zA-Z0-9-]+\.(?:dev|io|me|com|in)(?:\/[^\s|]+)?)/i);

  const firstLine = lines[0] || '';
  const fullName =
    firstLine && !firstLine.includes('@') && firstLine.length <= 50
      ? firstLine.replace(/[|•]/g, '').trim()
      : '';

  // Try extracting location from top 3 lines
  let location = '';
  for (const topLine of lines.slice(0, 4)) {
    const parts = topLine.split(/[|•]/).map((p) => p.trim());
    for (const p of parts) {
      if (
        p &&
        p !== fullName &&
        !p.includes('@') &&
        !p.match(/\d{5,}/) &&
        !p.toLowerCase().includes('linkedin') &&
        p.length <= 36
      ) {
        if (/,/.test(p) || /\b(india|usa|uk|delhi|mumbai|bengaluru|bangalore|hyderabad|chennai|pune|kochi|new york|london|remote)\b/i.test(p)) {
          location = p;
          break;
        }
      }
    }
    if (location) break;
  }

  let title = '';
  if (lines[1] && !lines[1].includes('@') && !lines[1].match(/\d{6,}/) && !detectHeading(lines[1])) {
    const candidate = lines[1].split('|')[0].trim();
    if (candidate.length <= 60 && candidate !== location) title = candidate;
  }

  // Group lines into sections
  const buckets = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
  };
  const foundNonStandardHeadings = [];
  let activeType = null;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const heading = detectHeading(line);
    if (heading) {
      activeType = heading.type;
      const standardList = {
        summary: 'professional summary',
        experience: 'work experience',
        education: 'education',
        skills: 'skills',
        projects: 'projects',
        certifications: 'certifications',
        languages: 'languages',
      };
      if (
        !['summary', 'professional summary', 'profile', 'experience', 'work experience', 'professional experience', 'education', 'skills', 'technical skills', 'projects', 'certifications', 'languages'].includes(
          heading.originalTitle.toLowerCase()
        )
      ) {
        foundNonStandardHeadings.push({ from: heading.originalTitle, to: standardList[heading.type] || heading.type });
      }
      continue;
    }
    if (activeType) {
      buckets[activeType].push(line);
    }
  }

  // Parse experience items
  const expItems = [];
  let currentExp = null;
  for (const line of buckets.experience) {
    const isBullet = /^[-•*▪➢➤]/.test(line);
    if (isBullet) {
      const cleanBullet = line.replace(/^[-•*▪➢➤]\s*/, '').trim();
      if (!currentExp) {
        currentExp = { id: `exp-${Date.now()}-${expItems.length}`, role: 'Role', company: '', startDate: '', endDate: '', bullets: [] };
        expItems.push(currentExp);
      }
      if (cleanBullet) currentExp.bullets.push(cleanBullet);
    } else {
      const dates = parseDateRange(line);
      const withoutDates = dates ? line.replace(dates.fullMatch, '').replace(/[()]/g, '').trim() : line;
      const splitParts = withoutDates.split(/\s+(?:at|@|-|–|—|\|)\s+/i).map((s) => s.trim()).filter(Boolean);
      currentExp = {
        id: `exp-${Date.now()}-${expItems.length}`,
        role: splitParts[0] || withoutDates || 'Position',
        company: splitParts[1] || '',
        startDate: dates ? dates.startDate : '',
        endDate: dates ? dates.endDate : '',
        bullets: [],
      };
      expItems.push(currentExp);
    }
  }

  // Parse education items
  const eduItems = [];
  for (const line of buckets.education) {
    if (/^[-•*]/.test(line) && eduItems.length > 0) {
      eduItems[eduItems.length - 1].bullets.push(line.replace(/^[-•*]\s*/, '').trim());
      continue;
    }
    const dates = parseDateRange(line);
    const singleYear = !dates ? line.match(/\b(19\d{2}|20\d{2})\b/) : null;
    const cleaned = line
      .replace(dates ? dates.fullMatch : '', '')
      .replace(singleYear ? singleYear[0] : '', '')
      .replace(/[(),]+$/g, '')
      .trim();
    const parts = cleaned.split(/[,|\-–—]/).map((s) => s.trim()).filter(Boolean);
    eduItems.push({
      id: `edu-${Date.now()}-${eduItems.length}`,
      degree: parts[0] || cleaned || 'Degree',
      school: parts[1] || '',
      startDate: dates ? dates.startDate : '',
      endDate: dates ? dates.endDate : singleYear ? singleYear[0] : '',
      bullets: parts.slice(2),
    });
  }

  // Parse projects
  const projItems = [];
  let currentProj = null;
  for (const line of buckets.projects) {
    if (/^[-•*]/.test(line)) {
      if (!currentProj) {
        currentProj = { id: `proj-${Date.now()}`, name: 'Project', issuer: '', startDate: '', endDate: '', bullets: [] };
        projItems.push(currentProj);
      }
      currentProj.bullets.push(line.replace(/^[-•*]\s*/, '').trim());
    } else {
      const dates = parseDateRange(line);
      currentProj = {
        id: `proj-${Date.now()}-${projItems.length}`,
        name: line.replace(dates ? dates.fullMatch : '', '').trim(),
        issuer: '',
        startDate: dates ? dates.startDate : '',
        endDate: dates ? dates.endDate : '',
        bullets: [],
      };
      projItems.push(currentProj);
    }
  }

  // Parse certifications
  const certItems = buckets.certifications.map((line, idx) => ({
    id: `cert-${Date.now()}-${idx}`,
    name: line.replace(/^[-•*]\s*/, '').trim(),
    issuer: '',
    startDate: '',
    endDate: '',
    bullets: [],
  }));

  // Parse skills
  const skillItems = buckets.skills
    .join(', ')
    .split(/[,|•/\n]+/)
    .map((s) => s.replace(/^[-•*]\s*/, '').trim())
    .filter((s) => s.length >= 2 && s.length <= 40);

  // Parse languages
  const langItems = buckets.languages
    .join(', ')
    .split(/[,|•/\n]+/)
    .map((s) => s.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);

  // Build BEFORE (raw legacy audit) vs AFTER (cleaned & standardized)
  const rawAuditResume = {
    fullName,
    title,
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0] : '',
    location,
    linkedin: linkedinMatch ? linkedinMatch[0] : '',
    portfolio: githubOrPortfolioMatch && !githubOrPortfolioMatch[0].includes('linkedin') ? githubOrPortfolioMatch[0] : '',
    sections: [
      { id: 'sec-summary', type: 'summary', title: foundNonStandardHeadings.find((h) => h.to.includes('summary'))?.from || 'Professional Summary', hidden: buckets.summary.length === 0, content: buckets.summary.join(' ') },
      { id: 'sec-experience', type: 'experience', title: foundNonStandardHeadings.find((h) => h.to.includes('experience'))?.from || 'Work Experience', hidden: expItems.length === 0, items: expItems },
      { id: 'sec-education', type: 'education', title: foundNonStandardHeadings.find((h) => h.to.includes('education'))?.from || 'Education', hidden: eduItems.length === 0, items: eduItems },
      { id: 'sec-skills', type: 'skills', title: foundNonStandardHeadings.find((h) => h.to.includes('skills'))?.from || 'Skills', hidden: skillItems.length === 0, items: skillItems },
      { id: 'sec-projects', type: 'projects', title: 'Projects', hidden: projItems.length === 0, items: projItems },
      { id: 'sec-certifications', type: 'certifications', title: 'Certifications', hidden: certItems.length === 0, items: certItems },
      { id: 'sec-languages', type: 'languages', title: 'Languages', hidden: langItems.length === 0, items: langItems },
    ],
  };

  // Detect column artifacts / weird spacing from raw PDF extraction
  const hasColumnArtifacts = /\s{5,}/.test(text);
  const beforeScoreObj = ATS_ENGINE.scoreResume(rawAuditResume, {
    isMultiColumn: hasColumnArtifacts,
    usesIcons: false,
    usesSkillBars: false,
    contactInHeaderFooter: false,
  });

  // Auto-clean standardized resume for AFTER
  const normalizeDate = (d) => {
    if (!d) return '';
    const trimmed = d.trim();
    if (/^'\d{2}$/.test(trimmed)) return `01/20${trimmed.slice(1)}`;
    if (/^\d{4}$/.test(trimmed)) return `05/${trimmed}`;
    return trimmed;
  };

  const cleanedResume = {
    id: `imported-${Date.now()}`,
    versionName: fullName ? `${fullName} — ATS Redesigned` : 'Redesigned Resume',
    fullName: rawAuditResume.fullName,
    title: rawAuditResume.title || (expItems[0]?.role ? expItems[0].role : 'Professional'),
    email: rawAuditResume.email,
    phone: rawAuditResume.phone,
    location: rawAuditResume.location,
    linkedin: rawAuditResume.linkedin,
    portfolio: rawAuditResume.portfolio,
    coverLetter: {
      recipientName: 'Hiring Manager',
      companyName: '',
      roleTitle: rawAuditResume.title || '',
      body: '',
    },
    sections: [
      { id: 'sec-summary', type: 'summary', title: 'Professional Summary', hidden: false, content: buckets.summary.join(' ') },
      {
        id: 'sec-experience',
        type: 'experience',
        title: 'Work Experience',
        hidden: false,
        items: expItems.map((item) => ({
          ...item,
          startDate: normalizeDate(item.startDate),
          endDate: normalizeDate(item.endDate),
        })),
      },
      {
        id: 'sec-education',
        type: 'education',
        title: 'Education',
        hidden: false,
        items: eduItems.map((item) => ({
          ...item,
          startDate: normalizeDate(item.startDate),
          endDate: normalizeDate(item.endDate),
        })),
      },
      { id: 'sec-skills', type: 'skills', title: 'Skills', hidden: false, items: skillItems },
      { id: 'sec-projects', type: 'projects', title: 'Projects', hidden: projItems.length === 0, items: projItems },
      { id: 'sec-certifications', type: 'certifications', title: 'Certifications', hidden: certItems.length === 0, items: certItems },
      { id: 'sec-languages', type: 'languages', title: 'Languages', hidden: langItems.length === 0, items: langItems },
    ],
  };

  const afterScoreObj = ATS_ENGINE.scoreResume(cleanedResume, {
    isMultiColumn: false,
    usesIcons: false,
    usesSkillBars: false,
    contactInHeaderFooter: false,
  });

  const detectedBreakages = [
    ...(hasColumnArtifacts ? ['Detected multi-column spacing gaps that scramble reading order in legacy ATS.'] : []),
    ...foundNonStandardHeadings.map((h) => `Non-standard heading "${h.from}" auto-fixed to "${h.to}".`),
    ...beforeScoreObj.issues,
  ];

  return {
    cleanedResume,
    beforeScore: beforeScoreObj.score,
    afterScore: afterScoreObj.score,
    detectedBreakages: Array.from(new Set(detectedBreakages)),
    rawLength: text.length,
  };
}

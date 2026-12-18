export const ATS_ENGINE = (() => {
  const STANDARD_HEADINGS = {
    summary: ['summary', 'professional summary', 'profile'],
    experience: ['experience', 'work experience', 'professional experience'],
    education: ['education', 'academic background'],
    skills: ['skills', 'technical skills', 'core competencies'],
    projects: ['projects', 'key projects'],
    certifications: ['certifications', 'licenses & certifications', 'licenses'],
    languages: ['languages'],
  };

  const STOP_WORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'if', 'while', 'with', 'without', 'for', 'to', 'of', 'in', 'on', 'at', 'by', 'from',
    'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'should', 'could', 'can', 'may', 'might', 'must', 'this', 'that', 'these', 'those', 'we', 'you', 'they', 'our', 'your',
    'their', 'it', 'its', 'who', 'whom', 'which', 'what', 'where', 'when', 'why', 'how', 'all', 'any', 'both', 'each',
    'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
    'about', 'into', 'over', 'after', 'before', 'between', 'under', 'above', 'up', 'down', 'out', 'off', 'again', 'also',
    'role', 'job', 'position', 'company', 'team', 'work', 'working', 'experience', 'years', 'year', 'ability', 'strong',
    'good', 'excellent', 'required', 'preferred', 'plus', 'including', 'responsibilities', 'requirements', 'qualifications',
    'candidate', 'looking', 'seeking', 'join', 'must', 'knowledge', 'skills', 'using', 'used', 'across', 'within', 'through',
    'help', 'support', 'ensure', 'manage', 'develop', 'build', 'create', 'design', 'drive', 'lead', 'collaborate', 'new',
  ]);

  const DATE_PATTERNS = {
    mmYYYY: /^(0[1-9]|1[0-2])\/\d{4}$/,
    monthYYYY: /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}$/i,
    yearOnly: /^\d{4}$/,
    apostrophe: /'\d{2}/,
    present: /^(Present|Current|Now|Ongoing)$/i,
  };

  function generatePlainTextPreview(resume, templateMeta = {}) {
    const lines = [];
    const warnings = [];

    if (templateMeta.isMultiColumn) warnings.push('Multi-column layout detected: older ATS parsers may scramble left and right columns together.');
    if (templateMeta.usesIcons) warnings.push('Icons detected for contact info: replace icons with plain text labels like "Email:" and "Phone:".');
    if (templateMeta.usesSkillBars) warnings.push('Graphical skill bars or star ratings detected: ATS cannot read visual meters — use plain text lists.');

    if (resume.fullName) lines.push(resume.fullName.toUpperCase());
    if (resume.title) lines.push(resume.title);

    const contactParts = [
      resume.location,
      resume.phone ? `Phone: ${resume.phone}` : null,
      resume.email ? `Email: ${resume.email}` : null,
      resume.linkedin ? `LinkedIn: ${resume.linkedin}` : null,
      resume.portfolio ? `Portfolio: ${resume.portfolio}` : null,
    ].filter(Boolean);

    if (contactParts.length > 0) lines.push(contactParts.join(' | '));
    lines.push('');

    for (const section of resume.sections || []) {
      if (section.hidden) continue;
      const heading = (section.title || '').trim();
      if (heading) {
        lines.push(heading.toUpperCase());
        lines.push('-'.repeat(Math.min(heading.length, 40)));
      }
      if (section.type === 'summary' && section.content) {
        lines.push(section.content.trim());
      } else if (section.type === 'skills' && Array.isArray(section.items)) {
        lines.push(section.items.join(', '));
      } else if (Array.isArray(section.items)) {
        for (const item of section.items) {
          if (typeof item === 'string') { lines.push(`- ${item.trim()}`); continue; }
          const headerLine = [item.role || item.degree || item.name, item.company || item.school || item.issuer].filter(Boolean).join(' — ');
          const dateLine = [item.startDate, item.endDate].filter(Boolean).join(' - ');
          if (headerLine || dateLine) lines.push([headerLine, dateLine].filter(Boolean).join(' | '));
          if (Array.isArray(item.bullets)) {
            for (const b of item.bullets) { if (b && b.trim()) lines.push(`- ${b.trim()}`); }
          } else if (item.description) {
            lines.push(item.description.trim());
          }
          lines.push('');
        }
      }
      lines.push('');
    }
    return { text: lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(), warnings };
  }

  function tokenize(text) {
    return (text || '').toLowerCase().replace(/[^\w\s+#.-]/g, ' ').split(/\s+/)
      .map((t) => t.replace(/^[-.]+|[-.]+$/g, '')).filter((t) => t.length >= 2 && !/^\d+$/.test(t));
  }

  function matchJobDescription(resumeText, jobDescription, maxKeywords = 30) {
    if (!jobDescription || !jobDescription.trim()) return { matchScore: 0, matched: [], missing: [], totalChecked: 0 };
    const jdTokens = tokenize(jobDescription);
    const freqMap = new Map();

    for (const token of jdTokens) {
      if (STOP_WORDS.has(token)) continue;
      freqMap.set(token, (freqMap.get(token) || 0) + 1);
    }
    for (let i = 0; i < jdTokens.length - 1; i++) {
      const a = jdTokens[i], b = jdTokens[i + 1];
      if (!STOP_WORDS.has(a) && !STOP_WORDS.has(b) && a !== b) {
        const phrase = `${a} ${b}`;
        freqMap.set(phrase, (freqMap.get(phrase) || 0) + 1);
      }
    }

    const rankedKeywords = Array.from(freqMap.entries())
      .filter(([term, count]) => count >= 2 || term.includes(' ') || term.length >= 5)
      .sort((a, b) => (b[1] !== a[1] ? b[1] - a[1] : (b[0].includes(' ') ? 1 : 0) - (a[0].includes(' ') ? 1 : 0)))
      .slice(0, maxKeywords).map(([term]) => term);

    const normalizedResume = ` ${(resumeText || '').toLowerCase()} `;
    const matched = [], missing = [];
    for (const kw of rankedKeywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|[^\\w+#])${escaped}([^\\w+#]|$)`, 'i');
      if (regex.test(normalizedResume)) matched.push(kw);
      else missing.push(kw);
    }
    return { matchScore: rankedKeywords.length ? Math.round((matched.length / rankedKeywords.length) * 100) : 0, matched, missing, totalChecked: rankedKeywords.length };
  }

  function auditDates(resume) {
    const foundFormats = new Set(), badDates = [];
    for (const section of resume.sections || []) {
      if (section.hidden || !Array.isArray(section.items)) continue;
      for (const item of section.items) {
        for (const d of [item.startDate, item.endDate]) {
          if (!d || typeof d !== 'string') continue;
          const clean = d.trim();
          if (!clean || DATE_PATTERNS.present.test(clean)) continue;
          if (DATE_PATTERNS.apostrophe.test(clean)) badDates.push(`"${clean}" (avoid apostrophe years like '23)`);
          else if (DATE_PATTERNS.yearOnly.test(clean)) badDates.push(`"${clean}" (add a month, e.g., 05/${clean})`);
          else if (DATE_PATTERNS.mmYYYY.test(clean)) foundFormats.add('MM/YYYY');
          else if (DATE_PATTERNS.monthYYYY.test(clean)) foundFormats.add('Month YYYY');
          else badDates.push(`"${clean}" (non-standard format)`);
        }
      }
    }
    return { isConsistent: foundFormats.size <= 1 && badDates.length === 0, mixedFormats: foundFormats.size > 1, badDates };
  }

  function hasSectionContent(sec) {
    if (!sec || sec.hidden) return false;
    if (sec.type === 'summary') return Boolean(sec.content && sec.content.trim().length > 0);
    if (sec.type === 'skills' || sec.type === 'languages') {
      return Array.isArray(sec.items) && sec.items.some((i) => typeof i === 'string' && i.trim().length > 0);
    }
    if (Array.isArray(sec.items)) {
      return sec.items.some((item) => {
        if (typeof item === 'string') return item.trim().length > 0;
        return Boolean(
          item?.role?.trim() ||
          item?.degree?.trim() ||
          item?.name?.trim() ||
          item?.company?.trim() ||
          item?.school?.trim() ||
          item?.description?.trim() ||
          (Array.isArray(item?.bullets) && item.bullets.some((b) => b && b.trim()))
        );
      });
    }
    return false;
  }

  function scoreResume(resume, templateMeta = {}, jobDescription = '') {
    const { text: plainText, warnings: parserWarnings } = generatePlainTextPreview(resume, templateMeta);
    const jdResult = matchJobDescription(plainText, jobDescription);
    let score = 0;
    const issues = [], passed = [];

    const visibleSections = (resume.sections || []).filter((s) => !s.hidden);
    const populatedSections = visibleSections.filter(hasSectionContent);
    const hasAnyContent = Boolean(
      resume.fullName?.trim() ||
      resume.email?.trim() ||
      resume.phone?.trim() ||
      populatedSections.length > 0
    );

    // 1. Contact & Header Details (up to 18 pts)
    let contactPts = 0;
    if (resume.fullName?.trim()) contactPts += 4;
    else issues.push('Add your full name at the top of the resume.');
    if (resume.title?.trim()) contactPts += 3;
    if (resume.email?.trim() && /\S+@\S+\.\S+/.test(resume.email)) contactPts += 5;
    else issues.push('Add a valid email address in the main document body.');
    if (resume.phone?.trim()) contactPts += 4;
    else issues.push('Add a reachable phone number.');
    if (resume.location?.trim() || resume.linkedin?.trim() || resume.portfolio?.trim()) contactPts += 2;
    if (!templateMeta.contactInHeaderFooter && hasAnyContent) contactPts += 0;
    if (templateMeta.contactInHeaderFooter) {
      contactPts = Math.max(0, contactPts - 4);
      issues.push('Move contact info out of the PDF header/footer into the main body.');
    }
    if (contactPts >= 16) passed.push('Contact details are complete and placed in the body.');
    score += contactPts;

    // 2. Layout & Parser Safety (up to 15 pts, scales once content exists)
    if (hasAnyContent) {
      let layoutPts = 15;
      if (templateMeta.isMultiColumn) { layoutPts -= 8; issues.push('Switch to a single-column layout for the highest ATS parsing accuracy.'); }
      if (templateMeta.usesIcons) { layoutPts -= 4; issues.push('Remove icons next to phone/email; use plain text labels.'); }
      if (templateMeta.usesSkillBars) { layoutPts -= 3; issues.push('Remove graphical skill bars/stars; list skills as plain text.'); }
      if (layoutPts === 15) passed.push('Clean single-column structure with no parsing blockers.');
      score += Math.max(0, layoutPts);
    }

    // 3. Populated Sections & Standard Headings (up to 15 pts)
    const allStandardNames = Object.values(STANDARD_HEADINGS).flat();
    let nonStandardCount = 0;
    for (const sec of populatedSections) {
      if (!allStandardNames.includes((sec.title || '').trim().toLowerCase())) {
        nonStandardCount++;
        issues.push(`Rename "${sec.title}" to a standard heading (e.g., Experience, Education, Skills).`);
      }
    }
    if (populatedSections.length > 0) {
      const completenessFactor = Math.min(1, populatedSections.length / 4);
      const headingPts = Math.max(0, Math.round(15 * completenessFactor) - nonStandardCount * 4);
      if (nonStandardCount === 0 && populatedSections.length >= 3) {
        passed.push('All populated section headings match standard ATS naming conventions.');
      }
      score += headingPts;
    } else {
      issues.push('Fill in at least 3 sections (Summary, Experience/Projects, Education, Skills).');
    }

    // 4. Summary & Skills Content (up to 15 pts)
    const summarySec = populatedSections.find((s) => s.type === 'summary');
    if (summarySec) {
      const wordCount = summarySec.content.trim().split(/\s+/).length;
      score += wordCount >= 15 ? 7 : 4;
      if (wordCount >= 15) passed.push('Professional Summary provides strong role context.');
      else issues.push('Expand your Professional Summary to 2–3 concise sentences.');
    } else {
      issues.push('Add a concise Professional Summary tailored to your target role.');
    }

    const skillsSec = populatedSections.find((s) => s.type === 'skills');
    const skillCount = Array.isArray(skillsSec?.items) ? skillsSec.items.filter(Boolean).length : 0;
    if (skillCount > 0) {
      score += Math.min(8, Math.round((skillCount / 6) * 8));
      if (skillCount >= 5) passed.push(`${skillCount} core skills listed for ATS keyword indexing.`);
      else issues.push('Add at least 5–8 relevant hard and soft skills.');
    } else {
      issues.push('Add key skills in your Skills section.');
    }

    // 5. Date Consistency (up to 10 pts when dates exist)
    const dateAudit = auditDates(resume);
    let hasAnyDate = false;
    for (const sec of populatedSections) {
      if (Array.isArray(sec.items)) {
        for (const item of sec.items) {
          if (item?.startDate?.trim() || item?.endDate?.trim()) hasAnyDate = true;
        }
      }
    }
    if (hasAnyDate) {
      let datePts = 10;
      if (dateAudit.mixedFormats) { datePts -= 4; issues.push('Use one consistent date format throughout (either MM/YYYY or Month YYYY).'); }
      if (dateAudit.badDates.length > 0) { datePts -= Math.min(6, dateAudit.badDates.length * 2); issues.push(`Fix non-standard dates: ${dateAudit.badDates.slice(0, 3).join(', ')}.`); }
      if (dateAudit.isConsistent) passed.push('Dates are consistently formatted and easy to calculate.');
      score += Math.max(0, datePts);
    }

    // 6. Quantified Experience / Project Bullets (up to 15 pts)
    const allBullets = [];
    for (const sec of populatedSections) {
      if (Array.isArray(sec.items)) {
        for (const item of sec.items) { if (Array.isArray(item.bullets)) allBullets.push(...item.bullets.filter((b) => b && b.trim())); }
      }
    }
    const quantifiedCount = allBullets.filter((b) => /\d+%?|\$|\₹|x\b/i.test(b)).length;
    let bulletPts = 0;
    if (allBullets.length > 0) {
      bulletPts = Math.round(Math.min(15, (quantifiedCount / allBullets.length) * 10 + Math.min(5, allBullets.length)));
      if (quantifiedCount === 0) issues.push('Add measurable numbers (e.g., %, revenue, hours saved) to your bullets.');
      else passed.push(`${quantifiedCount} of ${allBullets.length} bullet points include measurable results.`);
    } else {
      issues.push('Add concise bullet points under Work Experience or Projects.');
    }
    score += bulletPts;

    // 7. Job Description Keyword Match (up to 12 pts)
    let keywordPts = 0;
    if (jobDescription && jobDescription.trim() && hasAnyContent) {
      keywordPts = Math.round((jdResult.matchScore / 100) * 12);
      if (jdResult.matchScore >= 70) passed.push(`Strong keyword match (${jdResult.matchScore}%) against the pasted job description.`);
      else issues.push(`Low keyword match (${jdResult.matchScore}%). Consider adding missing terms: ${jdResult.missing.slice(0, 5).join(', ')}.`);
    } else if (hasAnyContent) {
      keywordPts = populatedSections.length >= 3 ? 6 : 3;
      issues.push('Paste a target job description to unlock exact keyword match scoring.');
    }
    score += keywordPts;

    return { score: Math.min(100, Math.max(0, score)), passed, issues, parserPreview: plainText, parserWarnings, keywordMatch: jdResult };
  }

  return { generatePlainTextPreview, matchJobDescription, scoreResume };
})();

export default ATS_ENGINE;

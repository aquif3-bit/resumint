import React, { useEffect, useState, useMemo } from 'react';
import QRCode from 'qrcode';
import { Mail, Phone, MapPin, Linkedin, Globe } from 'lucide-react';
import { FONT_OPTIONS, MARGIN_PRESETS } from '../data/templates';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SectionHeading({ title, styleType, accent, headingColor }) {
  const label = title || 'Section';
  const textColor = headingColor || undefined;
  const borderColor = headingColor || accent;

  switch (styleType) {
    case 'underline-accent':
      return (
        <h3
          className="text-[1.05em] font-bold uppercase tracking-wider pb-1 mb-2 border-b-2"
          style={{ borderColor, color: textColor || accent }}
        >
          {label}
        </h3>
      );
    case 'full-rule':
      return (
        <h3
          className="text-[1em] font-bold uppercase tracking-wider pb-1 mb-2 border-b"
          style={{ borderColor: textColor || '#1e293b', color: textColor || '#0f172a' }}
        >
          {label}
        </h3>
      );
    case 'double-rule':
      return (
        <h3
          className="text-[1.05em] font-bold uppercase tracking-widest pb-1 mb-2.5 border-b-4 border-double"
          style={{ borderColor, color: textColor || '#0f172a' }}
        >
          {label}
        </h3>
      );
    case 'left-border':
      return (
        <h3
          className="text-[1em] font-bold uppercase tracking-wider pl-2.5 mb-2 border-l-4"
          style={{ borderColor, color: textColor || '#0f172a' }}
        >
          {label}
        </h3>
      );
    case 'pill-label':
      return (
        <div className="mb-2">
          <span
            className="inline-block px-2.5 py-0.5 rounded-full text-[0.88em] font-bold uppercase tracking-wider text-white"
            style={{ backgroundColor: textColor || accent }}
          >
            {label}
          </span>
        </div>
      );
    case 'caps-spaced':
      return (
        <h3
          className="text-[0.9em] font-bold uppercase tracking-[0.2em] mb-2"
          style={{ color: textColor || '#64748b' }}
        >
          {label}
        </h3>
      );
    case 'mono-bracket':
      return (
        <h3
          className="text-[0.95em] font-bold uppercase tracking-wider mb-2 font-mono"
          style={{ color: textColor || accent }}
        >
          // {label}
        </h3>
      );
    case 'timeline':
      return (
        <h3
          className="text-[1.02em] font-extrabold uppercase tracking-wider pb-1 mb-2.5 border-b flex items-center gap-2"
          style={{ borderColor: `${borderColor}40`, color: textColor || accent }}
        >
          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: borderColor }} />
          {label}
        </h3>
      );
    case 'carded':
      return (
        <h3
          className="text-[0.96em] font-extrabold uppercase tracking-wider mb-2"
          style={{ color: textColor || accent }}
        >
          {label}
        </h3>
      );
    case 'underline':
    default:
      return (
        <h3
          className="text-[1em] font-bold uppercase tracking-wider pb-1 mb-2 border-b"
          style={{ borderColor: textColor || '#cbd5e1', color: textColor || '#0f172a' }}
        >
          {label}
        </h3>
      );
  }
}

function SkillsBlock({ items, skillStyle, accent, darkSidebar = false }) {
  const list = (items || []).filter(Boolean);
  if (list.length === 0) return null;

  if (skillStyle === 'bars') {
    return (
      <div className="space-y-1.5">
        {list.map((skill, idx) => {
          const pct = Math.max(68, 96 - (idx % 5) * 6);
          return (
            <div key={idx} className="text-[0.88em]">
              <div className={`flex justify-between font-medium mb-0.5 ${darkSidebar ? 'text-slate-100' : 'text-slate-800'}`}>
                <span>{skill}</span>
              </div>
              <div className={`h-1.5 rounded-full overflow-hidden ${darkSidebar ? 'bg-white/20' : 'bg-slate-200'}`}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, backgroundColor: darkSidebar ? '#ffffff' : accent }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (skillStyle === 'tags' || skillStyle === 'mono-tags') {
    return (
      <div className="flex flex-wrap gap-1.5">
        {list.map((skill, idx) => (
          <span
            key={idx}
            className={`px-2 py-0.5 rounded text-[0.85em] font-medium ${
              skillStyle === 'mono-tags' ? 'font-mono' : ''
            } ${
              darkSidebar
                ? 'bg-white/15 text-white border border-white/25'
                : 'bg-slate-100 text-slate-800 border border-slate-200'
            }`}
          >
            {skill}
          </span>
        ))}
      </div>
    );
  }

  if (skillStyle === 'pipe') {
    return <p className="text-[0.92em] leading-relaxed text-slate-800">{list.join('  |  ')}</p>;
  }

  return <p className="text-[0.92em] leading-relaxed text-slate-800">{list.join(', ')}</p>;
}

function SectionItems({ section, skillStyle, accent, sectionStyle, darkSidebar = false }) {
  if (section.type === 'summary') {
    return section.content ? (
      <p className="text-[0.94em] leading-relaxed text-slate-700 whitespace-pre-line">
        {section.content}
      </p>
    ) : null;
  }

  if (section.type === 'skills' || section.type === 'languages') {
    return (
      <SkillsBlock
        items={section.items}
        skillStyle={section.type === 'languages' ? 'comma' : skillStyle}
        accent={accent}
        darkSidebar={darkSidebar}
      />
    );
  }

  const items = Array.isArray(section.items) ? section.items : [];
  if (items.length === 0) return null;

  const isTimeline = sectionStyle === 'timeline' && !darkSidebar;

  return (
    <div className={isTimeline ? 'space-y-3 border-l-2 pl-3.5 ml-1' : 'space-y-2.5'} style={isTimeline ? { borderColor: `${accent}45` } : undefined}>
      {items.map((item, idx) => {
        if (typeof item === 'string') {
          return (
            <div key={idx} className="text-[0.92em] text-slate-800 flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
              <span>{item}</span>
            </div>
          );
        }

        const primary = item.role || item.degree || item.name || '';
        const secondary = item.company || item.school || item.issuer || '';
        const dates = [item.startDate, item.endDate].filter(Boolean).join(' – ');

        return (
          <div key={item.id || idx} className="avoid-break relative">
            {isTimeline && (
              <span
                className="w-2.5 h-2.5 rounded-full border-2 border-white absolute -left-[20px] top-1"
                style={{ backgroundColor: accent }}
              />
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <div className="font-bold text-[0.98em] text-slate-900">
                {primary}
                {secondary && (
                  <span className="font-medium text-slate-600">
                    {' '}
                    — {secondary}
                    {item.location ? `, ${item.location}` : ''}
                  </span>
                )}
              </div>
              {dates && (
                <div className="text-[0.86em] font-semibold text-slate-500 shrink-0">
                  {dates}
                </div>
              )}
            </div>
            {Array.isArray(item.bullets) && item.bullets.filter(Boolean).length > 0 && (
              <ul className="mt-1 space-y-0.5 list-disc pl-4 text-[0.91em] text-slate-700 leading-snug">
                {item.bullets.filter(Boolean).map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}
            {item.description && (
              <p className="mt-1 text-[0.91em] text-slate-700 leading-snug">{item.description}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ResumeRenderer({
  resume,
  template,
  design = {},
  unlockedTier = 'free',
  viewMode = 'resume',
  watermarkText = 'Minted with ResuMint • resumint.app',
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  const accent = design.accentColor || template.defaultAccent || '#059669';
  const secondaryAccent = template.secondaryAccent || accent;
  const headingColor = design.headingColor || '';
  const fontChoice = FONT_OPTIONS.find((f) => f.id === (design.fontFamily || template.defaultFont)) || FONT_OPTIONS[0];
  const fontSizePt = design.fontSize || (template.compactDefault ? 9.5 : 10.2);
  const lineHeight = design.lineSpacing || (template.compactDefault ? 1.28 : 1.42);
  const marginCfg = MARGIN_PRESETS[design.marginPreset || (template.compactDefault ? 'compact' : 'standard')] || MARGIN_PRESETS.standard;
  const pageClass = design.pageSize === 'Letter' ? 'resume-sheet-letter' : 'resume-sheet-a4';

  const qrTarget = resume.portfolio || resume.linkedin || (resume.email ? `mailto:${resume.email}` : '');

  useEffect(() => {
    let active = true;
    if ((template.showQR || design.showQR) && qrTarget) {
      const normalizedUrl = qrTarget.startsWith('http') || qrTarget.startsWith('mailto:') ? qrTarget : `https://${qrTarget}`;
      QRCode.toDataURL(normalizedUrl, { width: 120, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } })
        .then((url) => {
          if (active) setQrDataUrl(url);
        })
        .catch(() => {
          if (active) setQrDataUrl('');
        });
    } else {
      setQrDataUrl('');
    }
    return () => {
      active = false;
    };
  }, [template.showQR, design.showQR, qrTarget]);

  const visibleSections = useMemo(
    () => (resume.sections || []).filter((s) => !s.hidden),
    [resume.sections]
  );

  const contactItems = useMemo(() => {
    const useIcons = template.meta?.usesIcons;
    const list = [];
    if (resume.location) list.push({ label: resume.location, icon: useIcons ? MapPin : null, prefix: '' });
    if (resume.phone) list.push({ label: resume.phone, icon: useIcons ? Phone : null, prefix: useIcons ? '' : 'Phone: ' });
    if (resume.email) list.push({ label: resume.email, icon: useIcons ? Mail : null, prefix: useIcons ? '' : 'Email: ' });
    if (resume.linkedin) list.push({ label: resume.linkedin, icon: useIcons ? Linkedin : null, prefix: useIcons ? '' : 'LinkedIn: ' });
    if (resume.portfolio) list.push({ label: resume.portfolio, icon: useIcons ? Globe : null, prefix: useIcons ? '' : 'Portfolio: ' });
    return list;
  }, [resume, template.meta?.usesIcons]);

  const showWatermark = unlockedTier === 'free' && template.tier === 'free';
  const isCarded = template.sectionStyle === 'carded';

  const containerStyle = {
    fontFamily: fontChoice.css,
    fontSize: `${fontSizePt}pt`,
    lineHeight,
  };

  // ================= COVER LETTER RENDER =================
  if (viewMode === 'cover-letter') {
    const cl = resume.coverLetter || {};
    return (
      <div
        className={`${pageClass} bg-white text-slate-900 shadow-lg relative flex flex-col justify-between ${marginCfg.paddingClass}`}
        style={containerStyle}
      >
        <div>
          <div className="border-b-2 pb-4 mb-6" style={{ borderColor: accent }}>
            <h1 className="text-[2em] font-extrabold tracking-tight text-slate-900" style={headingColor ? { color: headingColor } : undefined}>
              {resume.fullName || 'Your Name'}
            </h1>
            {resume.title && (
              <p className="text-[1.08em] font-semibold mt-0.5" style={{ color: accent }}>
                {resume.title}
              </p>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[0.86em] text-slate-600 mt-2">
              {contactItems.map((c, idx) => (
                <span key={idx}>
                  {c.prefix}
                  {c.label}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4 text-[0.98em] text-slate-800 leading-relaxed">
            <p className="text-slate-500 text-[0.9em]">
              {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <div>
              <p className="font-bold">Dear {cl.recipientName || 'Hiring Manager'},</p>
              {cl.companyName && <p className="text-slate-600">{cl.companyName}</p>}
            </div>

            {cl.roleTitle && (
              <p className="font-semibold" style={{ color: accent }}>
                Re: Application for {cl.roleTitle}
              </p>
            )}

            <p className="whitespace-pre-line">
              {cl.body ||
                `I am writing to express my strong interest in the ${
                  cl.roleTitle || resume.title || 'open'
                } position${cl.companyName ? ` at ${cl.companyName}` : ''}. With my background highlighted in the attached resume, I am confident in my ability to deliver measurable impact quickly and collaborate effectively with your team.\n\nThank you for your time and consideration. I welcome the opportunity to discuss how my skills align with your goals.`}
            </p>

            <div className="pt-6">
              <p>Sincerely,</p>
              <p className="font-bold text-[1.05em] mt-2">{resume.fullName || 'Your Name'}</p>
            </div>
          </div>
        </div>

        {showWatermark && (
          <div className="pt-4 mt-6 border-t border-slate-100 text-center text-[0.75em] text-slate-400">
            {watermarkText}
          </div>
        )}
      </div>
    );
  }

  // Reusable Header Block Renderer
  const renderSingleHeader = (fullBleed = false) => {
    const contactRow = (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.86em] text-slate-600 mt-1.5">
        {contactItems.map((c, idx) => {
          const Icon = c.icon;
          return (
            <span key={idx} className="inline-flex items-center gap-1">
              {Icon && <Icon className="w-3 h-3 opacity-75" style={{ color: accent }} />}
              <span>
                {c.prefix}
                {c.label}
              </span>
              {idx < contactItems.length - 1 && !Icon && <span className="ml-2 text-slate-300">|</span>}
            </span>
          );
        })}
      </div>
    );

    const bleedClass = fullBleed ? '-mx-10 -mt-10' : '';

    switch (template.headerStyle) {
      case 'gradient-hero':
        return (
          <header
            className={`p-7 ${bleedClass} mb-5 text-white relative overflow-hidden`}
            style={{ background: `linear-gradient(135deg, ${accent} 0%, ${secondaryAccent} 100%)` }}
          >
            <div className="flex items-center justify-between gap-4 relative z-10">
              <div>
                <h1 className="text-[2.15em] font-extrabold tracking-tight leading-tight">
                  {resume.fullName || 'YOUR NAME'}
                </h1>
                {resume.title && <p className="text-[1.08em] font-semibold opacity-95 mt-0.5">{resume.title}</p>}
              </div>
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center font-extrabold text-[1.15em] shrink-0">
                {getInitials(resume.fullName)}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[0.82em] mt-3 relative z-10">
              {contactItems.map((c, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded-full bg-white/15 border border-white/20">
                  {c.prefix}
                  {c.label}
                </span>
              ))}
            </div>
          </header>
        );

      case 'dark-luxe':
        return (
          <header className={`p-7 ${bleedClass} mb-5 bg-[#121619] text-white border-b-4`} style={{ borderColor: accent }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.78em] uppercase tracking-[0.22em] font-bold mb-1" style={{ color: accent }}>
                  {resume.title || 'EXECUTIVE PROFILE'}
                </p>
                <h1 className="text-[2.15em] font-extrabold tracking-tight leading-none">
                  {resume.fullName || 'YOUR NAME'}
                </h1>
              </div>
              {qrDataUrl && (
                <img src={qrDataUrl} alt="QR" className="w-14 h-14 rounded-lg bg-white p-0.5 shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[0.84em] text-slate-300 mt-3">
              {contactItems.map((c, idx) => (
                <span key={idx}>
                  {c.prefix}
                  {c.label}
                  {idx < contactItems.length - 1 ? '  •  ' : ''}
                </span>
              ))}
            </div>
          </header>
        );

      case 'split-magazine':
        return (
          <header className="pb-4 mb-5 border-b-2 border-slate-900 grid grid-cols-12 gap-4 items-end">
            <div className="col-span-7 border-l-4 pl-3.5" style={{ borderColor: accent }}>
              <h1
                className="text-[2.2em] font-black tracking-tight leading-[1.02] text-slate-900 uppercase"
                style={headingColor ? { color: headingColor } : undefined}
              >
                {resume.fullName || 'YOUR NAME'}
              </h1>
              {resume.title && (
                <p className="text-[1.02em] font-bold mt-1" style={{ color: accent }}>
                  {resume.title}
                </p>
              )}
            </div>
            <div className="col-span-5 text-right text-[0.82em] text-slate-600 space-y-0.5">
              {contactItems.map((c, idx) => (
                <div key={idx}>
                  {c.prefix}
                  {c.label}
                </div>
              ))}
            </div>
          </header>
        );

      case 'monogram-crest':
        return (
          <header className="pb-4 mb-5 border-b-2 flex items-center justify-between gap-4" style={{ borderColor: accent }}>
            <div className="flex items-center gap-3.5">
              <div
                className="w-14 h-14 rounded-full border-2 flex items-center justify-center font-extrabold text-[1.2em] shrink-0"
                style={{ borderColor: accent, color: accent, backgroundColor: `${accent}10` }}
              >
                {getInitials(resume.fullName)}
              </div>
              <div>
                <h1
                  className="text-[2em] font-extrabold tracking-tight text-slate-900 leading-tight"
                  style={headingColor ? { color: headingColor } : undefined}
                >
                  {resume.fullName || 'YOUR NAME'}
                </h1>
                {resume.title && (
                  <p className="text-[1.02em] font-semibold" style={{ color: accent }}>
                    {resume.title}
                  </p>
                )}
                {contactRow}
              </div>
            </div>
            {qrDataUrl && (
              <img src={qrDataUrl} alt="QR" className="w-14 h-14 border border-slate-200 rounded-lg p-0.5 shrink-0" />
            )}
          </header>
        );

      case 'ribbon-corner':
        return (
          <header className="relative pt-2 pb-4 mb-5 border-b-2 overflow-hidden" style={{ borderColor: accent }}>
            <div
              className="absolute -top-6 -right-6 w-20 h-20 rotate-45 opacity-90"
              style={{ backgroundColor: accent }}
            />
            <div className="flex items-start justify-between gap-4 pr-10">
              <div>
                <h1
                  className="text-[2.1em] font-extrabold tracking-tight text-slate-900"
                  style={headingColor ? { color: headingColor } : undefined}
                >
                  {resume.fullName || 'YOUR NAME'}
                </h1>
                {resume.title && (
                  <p className="text-[1.05em] font-semibold mt-0.5" style={{ color: accent }}>
                    {resume.title}
                  </p>
                )}
                {contactRow}
              </div>
              {qrDataUrl && (
                <img src={qrDataUrl} alt="QR" className="w-14 h-14 border border-slate-200 rounded-lg p-0.5 shrink-0 bg-white relative z-10" />
              )}
            </div>
          </header>
        );

      case 'solid-banner':
        return (
          <header className={`p-6 ${bleedClass} mb-5 text-white`} style={{ backgroundColor: accent }}>
            <h1 className="text-[2.1em] font-extrabold tracking-tight">{resume.fullName || 'YOUR NAME'}</h1>
            {resume.title && <p className="text-[1.08em] font-medium opacity-90 mt-0.5">{resume.title}</p>}
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[0.85em] opacity-90 mt-2">
              {contactItems.map((c, idx) => (
                <span key={idx}>
                  {c.prefix}
                  {c.label}
                  {idx < contactItems.length - 1 ? '  |  ' : ''}
                </span>
              ))}
            </div>
          </header>
        );

      case 'soft-band':
        return (
          <header className="p-5 rounded-xl bg-slate-100 border border-slate-200 mb-5">
            <h1 className="text-[2em] font-extrabold tracking-tight text-slate-900" style={headingColor ? { color: headingColor } : undefined}>
              {resume.fullName || 'YOUR NAME'}
            </h1>
            {resume.title && (
              <p className="text-[1.05em] font-semibold mt-0.5" style={{ color: accent }}>
                {resume.title}
              </p>
            )}
            {contactRow}
          </header>
        );

      case 'top-stripe':
        return (
          <header className="pt-3 border-t-[6px] mb-5" style={{ borderColor: accent }}>
            <h1 className="text-[2.1em] font-extrabold tracking-tight text-slate-900" style={headingColor ? { color: headingColor } : undefined}>
              {resume.fullName || 'YOUR NAME'}
            </h1>
            {resume.title && (
              <p className="text-[1.05em] font-semibold mt-0.5" style={{ color: accent }}>
                {resume.title}
              </p>
            )}
            {contactRow}
          </header>
        );

      case 'left-accent-bar':
        return (
          <header className="pl-4 border-l-4 mb-5" style={{ borderColor: accent }}>
            <h1 className="text-[2em] font-extrabold tracking-tight text-slate-900" style={headingColor ? { color: headingColor } : undefined}>
              {resume.fullName || 'YOUR NAME'}
            </h1>
            {resume.title && (
              <p className="text-[1.05em] font-semibold mt-0.5" style={{ color: accent }}>
                {resume.title}
              </p>
            )}
            {contactRow}
          </header>
        );

      case 'qr-header':
        return (
          <header className="flex items-start justify-between gap-4 pb-4 mb-5 border-b-2" style={{ borderColor: accent }}>
            <div>
              <h1 className="text-[2.05em] font-extrabold tracking-tight text-slate-900" style={headingColor ? { color: headingColor } : undefined}>
                {resume.fullName || 'YOUR NAME'}
              </h1>
              {resume.title && (
                <p className="text-[1.05em] font-semibold mt-0.5" style={{ color: accent }}>
                  {resume.title}
                </p>
              )}
              {contactRow}
            </div>
            {qrDataUrl && (
              <div className="text-center shrink-0">
                <img src={qrDataUrl} alt="Portfolio QR" className="w-16 h-16 border border-slate-200 rounded-lg p-0.5 bg-white" />
                <p className="text-[0.68em] text-slate-400 mt-0.5">Scan Profile</p>
              </div>
            )}
          </header>
        );

      case 'centered-classic':
      case 'centered-rule':
        return (
          <header className="text-center pb-3.5 mb-4 border-b-2" style={{ borderColor: template.headerStyle === 'centered-rule' ? accent : '#0f172a' }}>
            <h1 className="text-[2.05em] font-extrabold tracking-tight text-slate-900" style={headingColor ? { color: headingColor } : undefined}>
              {resume.fullName || 'YOUR NAME'}
            </h1>
            {resume.title && (
              <p className="text-[1.05em] font-semibold mt-0.5" style={{ color: accent }}>
                {resume.title}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.86em] text-slate-600 mt-1.5">
              {contactItems.map((c, idx) => (
                <span key={idx}>
                  {c.prefix}
                  {c.label}
                  {idx < contactItems.length - 1 ? '  |  ' : ''}
                </span>
              ))}
            </div>
          </header>
        );

      case 'compact-split':
        return (
          <header className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 mb-3.5 border-b border-slate-300">
            <div>
              <h1 className="text-[1.85em] font-extrabold text-slate-900" style={headingColor ? { color: headingColor } : undefined}>{resume.fullName || 'YOUR NAME'}</h1>
              {resume.title && (
                <p className="text-[0.98em] font-semibold" style={{ color: accent }}>
                  {resume.title}
                </p>
              )}
            </div>
            <div className="text-right text-[0.82em] text-slate-600 space-y-0.5">
              {contactItems.map((c, idx) => (
                <div key={idx}>
                  {c.prefix}
                  {c.label}
                </div>
              ))}
            </div>
          </header>
        );

      case 'left-minimal':
      default:
        return (
          <header className="pb-3.5 mb-4 border-b border-slate-200">
            <h1 className="text-[2.05em] font-extrabold tracking-tight text-slate-900" style={headingColor ? { color: headingColor } : undefined}>
              {resume.fullName || 'YOUR NAME'}
            </h1>
            {resume.title && (
              <p className="text-[1.05em] font-semibold mt-0.5" style={{ color: accent }}>
                {resume.title}
              </p>
            )}
            {contactRow}
          </header>
        );
    }
  };

  // ================= TWO-COLUMN TOP-HERO LAYOUT (Tier 2 Premier) =================
  if (template.layout === 'two-column-top-hero') {
    const sidebarTypes = new Set(['skills', 'languages', 'certifications', 'education']);
    const sidebarSections = visibleSections.filter((s) => sidebarTypes.has(s.type));
    const mainSections = visibleSections.filter((s) => !sidebarTypes.has(s.type));

    return (
      <div className={`${pageClass} bg-white text-slate-900 shadow-lg relative flex flex-col justify-between overflow-hidden`} style={containerStyle}>
        <div>
          {renderSingleHeader(false)}
          <div className="px-8 pb-8 grid grid-cols-12 gap-6">
            <div className="col-span-4 space-y-4 border-r border-slate-200 pr-4">
              {sidebarSections.map((sec) => (
                <section key={sec.id}>
                  <SectionHeading title={sec.title} styleType={template.sectionStyle} accent={accent} headingColor={headingColor} />
                  <SectionItems section={sec} skillStyle={template.skillStyle} accent={accent} sectionStyle={template.sectionStyle} />
                </section>
              ))}
            </div>
            <div className="col-span-8 space-y-4">
              {mainSections.map((sec) => (
                <section key={sec.id}>
                  <SectionHeading title={sec.title} styleType={template.sectionStyle} accent={accent} headingColor={headingColor} />
                  <SectionItems section={sec} skillStyle={template.skillStyle} accent={accent} sectionStyle={template.sectionStyle} />
                </section>
              ))}
            </div>
          </div>
        </div>
        {showWatermark && (
          <div className="py-2 text-center text-[0.75em] text-slate-400 border-t border-slate-100">
            {watermarkText}
          </div>
        )}
      </div>
    );
  }

  // ================= TWO-COLUMN SIDEBAR LAYOUTS (Tier 2) =================
  if (
    template.layout === 'two-column-left' ||
    template.layout === 'two-column-dark-left' ||
    template.layout === 'two-column-gradient-left' ||
    template.layout === 'two-column-right'
  ) {
    const isDarkLeft = template.layout === 'two-column-dark-left' || template.layout === 'two-column-gradient-left';
    const isGradientLeft = template.layout === 'two-column-gradient-left';
    const isRightSidebar = template.layout === 'two-column-right';
    const sidebarTypes = new Set(['skills', 'languages', 'certifications', 'education']);
    const sidebarSections = visibleSections.filter((s) => sidebarTypes.has(s.type));
    const mainSections = visibleSections.filter((s) => !sidebarTypes.has(s.type));

    const sidebarBgStyle = isGradientLeft
      ? { background: `linear-gradient(180deg, ${accent} 0%, ${secondaryAccent} 100%)` }
      : isDarkLeft
      ? { backgroundColor: accent }
      : undefined;

    const SidebarContent = (
      <aside
        className={`w-[33%] shrink-0 p-6 space-y-5 ${
          isDarkLeft ? 'text-white' : 'bg-slate-50 text-slate-900 border-r border-slate-200'
        }`}
        style={sidebarBgStyle}
      >
        <div>
          {isGradientLeft && (
            <div className="w-11 h-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center font-extrabold text-white mb-3">
              {getInitials(resume.fullName)}
            </div>
          )}
          <h1
            className={`text-[1.65em] font-extrabold leading-tight ${isDarkLeft ? 'text-white' : 'text-slate-900'}`}
            style={!isDarkLeft && headingColor ? { color: headingColor } : undefined}
          >
            {resume.fullName || 'Your Name'}
          </h1>
          {resume.title && (
            <p className={`text-[0.95em] font-semibold mt-1 ${isDarkLeft ? 'text-white/85' : ''}`} style={!isDarkLeft ? { color: accent } : undefined}>
              {resume.title}
            </p>
          )}
        </div>

        <div className={`space-y-1.5 text-[0.83em] ${isDarkLeft ? 'text-slate-100' : 'text-slate-600'}`}>
          {contactItems.map((c, idx) => {
            const Icon = c.icon;
            return (
              <div key={idx} className="flex items-start gap-1.5 break-all">
                {Icon && <Icon className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80" />}
                <span>
                  {c.prefix}
                  {c.label}
                </span>
              </div>
            );
          })}
        </div>

        {sidebarSections.map((sec) => (
          <div key={sec.id}>
            <h3
              className={`text-[0.88em] font-bold uppercase tracking-wider pb-1 mb-2 border-b ${
                isDarkLeft ? 'border-white/25 text-white' : 'border-slate-300 text-slate-900'
              }`}
            >
              {sec.title}
            </h3>
            <div className={isDarkLeft ? '[&_div]:text-slate-100 [&_span]:text-slate-100' : ''}>
              <SectionItems
                section={sec}
                skillStyle={template.skillStyle}
                accent={accent}
                darkSidebar={isDarkLeft}
              />
            </div>
          </div>
        ))}
      </aside>
    );

    const MainContent = (
      <main className="flex-1 p-7 space-y-5 bg-white">
        {mainSections.map((sec) => (
          <section key={sec.id}>
            <SectionHeading title={sec.title} styleType={template.sectionStyle} accent={accent} headingColor={headingColor} />
            <SectionItems section={sec} skillStyle={template.skillStyle} accent={accent} sectionStyle={template.sectionStyle} />
          </section>
        ))}
      </main>
    );

    return (
      <div className={`${pageClass} bg-white text-slate-900 shadow-lg relative flex flex-col`} style={containerStyle}>
        <div className="flex flex-1">
          {isRightSidebar ? (
            <>
              {MainContent}
              {SidebarContent}
            </>
          ) : (
            <>
              {SidebarContent}
              {MainContent}
            </>
          )}
        </div>
        {showWatermark && (
          <div className="py-2 text-center text-[0.75em] text-slate-400 border-t border-slate-100">
            {watermarkText}
          </div>
        )}
      </div>
    );
  }

  // ================= SINGLE-COLUMN TEMPLATES =================
  return (
    <div
      className={`${pageClass} bg-white text-slate-900 shadow-lg relative flex flex-col justify-between overflow-hidden ${marginCfg.paddingClass}`}
      style={containerStyle}
    >
      <div>
        {renderSingleHeader(true)}
        <div className={template.compactDefault ? 'space-y-3' : 'space-y-4'}>
          {visibleSections.map((sec) => (
            <section
              key={sec.id}
              className={isCarded ? 'p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80' : ''}
            >
              <SectionHeading title={sec.title} styleType={template.sectionStyle} accent={accent} headingColor={headingColor} />
              <SectionItems section={sec} skillStyle={template.skillStyle} accent={accent} sectionStyle={template.sectionStyle} />
            </section>
          ))}
        </div>
      </div>

      {showWatermark && (
        <div className="pt-4 mt-6 border-t border-slate-100 text-center text-[0.75em] text-slate-400">
          {watermarkText}
        </div>
      )}
    </div>
  );
}

/**
 * Scaled Live Thumbnail showing the user's ACTUAL data inside any template card
 */
export function ResumeThumbnail({ resume, template, design, unlockedTier }) {
  const boxRef = React.useRef(null);
  const [scale, setScale] = useState(0.25);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 20) setScale(w / 794);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className="w-full aspect-[794/1123] bg-white rounded-xl overflow-hidden relative border border-slate-200 pointer-events-none select-none"
    >
      <div
        className="origin-top-left"
        style={{
          width: '794px',
          height: '1123px',
          transform: `scale(${scale})`,
        }}
      >
        <ResumeRenderer
          resume={resume}
          template={template}
          design={{ ...design, accentColor: template.defaultAccent, fontFamily: template.defaultFont }}
          unlockedTier={unlockedTier}
        />
      </div>
    </div>
  );
}

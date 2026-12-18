import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Terminal,
  Target,
  Plus,
  Copy,
  Wand2,
  Flame,
} from 'lucide-react';
import { SAMPLE_JOB_DESCRIPTION } from '../data/sampleData';
import { useAnimatedNumber } from '../utils/useAnimatedNumber';

export default function AtsPanel({
  atsReport,
  jobDescription,
  onChangeJobDescription,
  activeTemplate,
  onAddMissingSkill,
  onSwitchToAtsTemplate,
}) {
  const { score, passed, issues, parserPreview, parserWarnings, keywordMatch } = atsReport;
  const animatedScore = useAnimatedNumber(score, 420);

  const scoreBadge =
    score >= 80 ? 'ATS Ready' : score >= 60 ? 'Needs Polish' : 'High Risk';

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-4 pb-24 lg:pb-8">
      {/* Live 0-100 Score Dial Card (Matching Video Dial) */}
      <div key={score} className="clay-card rounded-[30px] p-5 flex items-center gap-5 ats-score-ripple">
        <div className="clay-card-sm rounded-full p-2 w-28 h-28 shrink-0 flex items-center justify-center relative">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r={radius}
              stroke="#cbd3cf"
              strokeWidth="2.5"
              strokeDasharray="2 5"
              fill="none"
            />
            <circle
              cx="52"
              cy="52"
              r={radius}
              stroke="#ff572f"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Flame className="w-3.5 h-3.5 text-[#ff572f]" />
            <span className="font-display text-2xl font-black text-[#1a1e1d] tabular-nums leading-none">
              {animatedScore}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#69736f]">
              / 100
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="clay-coral-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold">
              {scoreBadge}
            </span>
            <span className="text-[11px] font-semibold text-[#69736f] truncate">
              {activeTemplate?.name}
            </span>
          </div>
          <h3 className="font-display text-base font-extrabold text-[#1a1e1d]">
            Live ATS Compatibility Score
          </h3>
          <p className="text-xs text-[#69736f] mt-1 leading-relaxed">
            Real-time audit of body contact placement, linear DOM order, standard headings, dates, metrics & JD keywords.
          </p>
        </div>
      </div>

      {/* Creative Layout Warning */}
      {(activeTemplate?.meta?.isMultiColumn || activeTemplate?.meta?.usesIcons || activeTemplate?.meta?.usesSkillBars) && (
        <div className="clay-card rounded-[24px] p-4 flex items-center justify-between gap-3 ring-2 ring-[#ff572f]/40">
          <div className="text-xs text-[#1a1e1d]">
            <p className="font-bold flex items-center gap-1.5 text-[#ff572f]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Creative Layout Warning
            </p>
            <p className="mt-0.5 text-[#69736f]">
              This template uses multi-columns, icons, or skill bars. Switch to a single-column layout for max ATS accuracy.
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitchToAtsTemplate}
            className="clay-coral-btn px-3.5 py-2 rounded-full text-xs font-bold shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <Wand2 className="w-3.5 h-3.5" /> Fix
          </button>
        </div>
      )}

      {/* Actionable Issues & Passed Checks */}
      {issues.length > 0 && (
        <div className="clay-card rounded-[28px] p-4 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" /> Actionable Issues ({issues.length})
          </h4>
          <ul className="space-y-1.5">
            {issues.map((issue, idx) => (
              <li
                key={idx}
                className="clay-inset text-xs text-[#1a1e1d] rounded-2xl px-3.5 py-2.5 flex items-start gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-[#ff572f] mt-1 shrink-0" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {passed.length > 0 && (
        <div className="clay-card rounded-[28px] p-4 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1a1e1d] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#ff572f]" /> Passed Checks ({passed.length})
          </h4>
          <ul className="space-y-1.5">
            {passed.map((item, idx) => (
              <li
                key={idx}
                className="clay-inset text-xs text-[#1a1e1d] rounded-2xl px-3.5 py-2.5 flex items-start gap-2"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#ff572f] mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Job Description Keyword Matcher */}
      <div className="clay-card rounded-[28px] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1a1e1d] flex items-center gap-1.5">
            <Target className="w-4 h-4 text-[#ff572f]" /> Job Description Keyword Matcher
          </h4>
          <button
            type="button"
            onClick={() => onChangeJobDescription(SAMPLE_JOB_DESCRIPTION)}
            className="text-xs font-bold text-[#ff572f] hover:underline cursor-pointer"
          >
            Paste Sample JD
          </button>
        </div>

        <textarea
          rows={4}
          value={jobDescription}
          onChange={(e) => onChangeJobDescription(e.target.value)}
          placeholder="Paste the target job posting here to match skills & keywords against your resume..."
          className="clay-input w-full p-3.5 text-xs rounded-2xl"
        />

        {keywordMatch.totalChecked > 0 && (
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-[#1a1e1d]">Keyword Match Rate</span>
                <span className="text-[#ff572f] tabular-nums">
                  {keywordMatch.matchScore}% ({keywordMatch.matched.length}/{keywordMatch.totalChecked})
                </span>
              </div>
              <div className="clay-inset-deep w-full h-3 rounded-full p-0.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ff8559] to-[#ff4f28] transition-all duration-300"
                  style={{ width: `${keywordMatch.matchScore}%` }}
                />
              </div>
            </div>

            {keywordMatch.matched.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-[#4e5854] uppercase mb-1.5">
                  Matched ({keywordMatch.matched.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {keywordMatch.matched.map((kw) => (
                    <span
                      key={kw}
                      className="clay-btn px-2.5 py-1 rounded-full text-[11px] font-bold text-[#1a1e1d]"
                    >
                      ✓ {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {keywordMatch.missing.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-[#ff572f] uppercase mb-1.5">
                  Missing Keywords — Tap to Add to Skills ({keywordMatch.missing.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {keywordMatch.missing.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => onAddMissingSkill(kw)}
                      className="clay-inset hover:ring-1 hover:ring-[#ff572f] px-2.5 py-1 rounded-full text-[#1a1e1d] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-[#ff572f]" /> {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Plain-Text Parser Preview (Dark Clay Well) */}
      <div className="clay-dark-well rounded-[28px] p-4 text-white space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#ff8559] flex items-center gap-1.5">
            <Terminal className="w-4 h-4" /> ATS Plain-Text Parser Preview
          </h4>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(parserPreview)}
            className="text-[11px] font-bold text-white/75 hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <Copy className="w-3 h-3" /> Copy
          </button>
        </div>
        <p className="text-[11px] text-white/60">
          Linear reading order seen by corporate ATS software when parsing your PDF.
        </p>

        {parserWarnings.length > 0 && (
          <div className="space-y-1">
            {parserWarnings.map((w, i) => (
              <div
                key={i}
                className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-[11px] text-amber-200"
              >
                ⚠ {w}
              </div>
            ))}
          </div>
        )}

        <pre className="p-3.5 rounded-2xl bg-black/35 border border-white/10 text-[11px] font-mono text-white/90 whitespace-pre-wrap max-h-72 overflow-y-auto custom-scrollbar leading-relaxed">
          {parserPreview || 'Start entering your details to preview the parsed plain-text output...'}
        </pre>
      </div>
    </div>
  );
}

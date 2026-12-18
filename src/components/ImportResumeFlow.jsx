import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Upload,
  FileText,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { extractTextFromFile, parseResumeText } from '../utils/resumeParser';
import { MESSY_RESUME_SAMPLE } from '../data/sampleData';

export default function ImportResumeFlow({ onApplyRedesigned, onBack }) {
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const fileInputRef = useRef(null);

  const runAnalysis = (text) => {
    setError('');
    if (!text || text.trim().length < 25) {
      setError('Please upload a resume file or paste at least a few lines of your resume text.');
      return;
    }
    const result = parseResumeText(text);
    setAnalysis(result);
  };

  const handleFiles = async (files) => {
    const file = files?.[0];
    if (!file) return;
    setIsLoading(true);
    setError('');
    setFileName(file.name);
    try {
      const extracted = await extractTextFromFile(file);
      setRawText(extracted);
      runAnalysis(extracted);
    } catch (err) {
      setError(err?.message || 'Failed to parse file. Try pasting your resume text below.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen clay-canvas text-[#1a1e1d] flex flex-col py-5 px-4">
      <header className="max-w-4xl w-full mx-auto clay-card rounded-full px-4 py-2.5 flex items-center justify-between gap-3 sticky top-4 z-20">
        <button
          type="button"
          onClick={onBack}
          className="clay-btn px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-bold text-[#1a1e1d] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Hub
        </button>
        <span className="text-xs font-bold text-[#1a1e1d] inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#ff572f]" /> 100% Browser-Private Parsing
        </span>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto py-8 space-y-6 animate-clay-emerge">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#1a1e1d]">
            Redesign Your Old Resume for{' '}
            <span className="text-[#ff572f]">Top ATS Score</span>
          </h1>
          <p className="mt-2 text-sm text-[#69736f]">
            Drop your <code>.pdf</code>, <code>.docx</code>, or <code>.txt</code> resume — or paste raw text directly.
          </p>
        </div>

        {!analysis && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Drag & Drop Clay Card */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`clay-card rounded-[32px] p-8 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                isDragging ? 'ring-2 ring-[#ff572f]' : ''
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              {isLoading ? (
                <Loader2 className="w-10 h-10 text-[#ff572f] animate-spin mb-3" />
              ) : (
                <div className="clay-inset w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <div className="w-10 h-10 rounded-full clay-coral-btn flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                </div>
              )}
              <h3 className="font-display font-bold text-[#1a1e1d] text-base">
                {fileName ? `Loaded: ${fileName}` : 'Drag & Drop Resume File'}
              </h3>
              <p className="text-xs text-[#69736f] mt-1">
                Supports PDF, DOCX & TXT • Extracted locally
              </p>
              <span className="mt-4 clay-dark-well px-5 py-2 rounded-full text-white text-xs font-bold">
                Choose File
              </span>
            </div>

            {/* Paste Clay Card */}
            <div className="clay-card rounded-[32px] p-5 flex flex-col">
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-bold text-[#1a1e1d] uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#ff572f]" /> Paste Resume Text
                </label>
                <button
                  type="button"
                  onClick={() => setRawText(MESSY_RESUME_SAMPLE)}
                  className="text-xs font-bold text-[#ff572f] hover:underline cursor-pointer"
                >
                  Try Messy Sample
                </button>
              </div>
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={7}
                placeholder="Paste your current resume text here..."
                className="clay-input w-full flex-1 p-3.5 text-xs font-mono rounded-2xl resize-none"
              />
              <button
                type="button"
                onClick={() => runAnalysis(rawText)}
                className="mt-3.5 w-full py-3.5 rounded-full clay-coral-btn text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> Analyze & Redesign Resume
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="clay-card rounded-2xl p-4 text-rose-700 text-sm font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {analysis && (
          <div className="clay-card rounded-[34px] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/60 pb-5">
              <div>
                <span className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Smart Parse Complete
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#1a1e1d]">
                  Before vs. After ATS Score
                </h2>
                <p className="text-xs text-[#69736f] mt-1">
                  Extracted {analysis.cleanedResume.fullName || 'Candidate'} •{' '}
                  {analysis.cleanedResume.sections.filter((s) => !s.hidden).length} active sections standardized
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAnalysis(null)}
                className="clay-btn px-4 py-2 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer self-start"
              >
                Upload Another
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="clay-inset rounded-[24px] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                  Before (Old Resume)
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-black text-rose-600 tabular-nums">
                    {analysis.beforeScore}
                  </span>
                  <span className="text-sm font-bold text-[#69736f]">/ 100</span>
                </div>
                <p className="text-xs text-[#69736f] mt-2">
                  Legacy formatting & heading blockers detected.
                </p>
              </div>

              <div className="clay-dark-well rounded-[24px] p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-wider text-[#ff8559]">
                  After (ResuMint ATS Ultimate)
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-black text-white tabular-nums">
                    {analysis.afterScore}
                  </span>
                  <span className="text-sm font-semibold text-white/60">/ 100</span>
                  {analysis.afterScore > analysis.beforeScore && (
                    <span className="ml-auto clay-coral-btn px-3 py-0.5 rounded-full text-xs font-bold">
                      +{analysis.afterScore - analysis.beforeScore} pts
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/75 mt-2">
                  Standardized headings, uniform dates, linear reading order.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#69736f] mb-3">
                What Broke in Your Old Resume
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {analysis.detectedBreakages.slice(0, 6).map((item, idx) => (
                  <div
                    key={idx}
                    className="clay-inset rounded-2xl p-3 text-xs text-[#1a1e1d] flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#ff572f] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
                {analysis.detectedBreakages.length === 0 && (
                  <div className="clay-inset rounded-2xl p-3 text-xs text-[#1a1e1d] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#ff572f]" />
                    Clean structure detected! Ready to enhance with metrics and keywords.
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onApplyRedesigned(analysis.cleanedResume, 'ats-ultimate-silicon-valley')}
                className="flex-1 py-3.5 px-6 rounded-full clay-coral-btn font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Apply ATS Ultimate & Open Studio <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onApplyRedesigned(analysis.cleanedResume, 'clean-classic')}
                className="clay-btn py-3.5 px-5 rounded-full text-[#1a1e1d] font-bold text-sm cursor-pointer"
              >
                Use Free Clean Classic
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

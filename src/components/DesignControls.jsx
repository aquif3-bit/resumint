import React from 'react';
import { Palette, Type, Maximize2, FileText, Lock, QrCode, Sparkles } from 'lucide-react';
import { FONT_OPTIONS, ACCENT_SWATCHES, MARGIN_PRESETS, TIER_LEVEL } from '../data/templates';

export default function DesignControls({
  design,
  onChangeDesign,
  resume,
  onChangeResume,
  unlockedTier,
  viewMode,
  onChangeViewMode,
  onOpenPricing,
}) {
  const userLevel = TIER_LEVEL[unlockedTier] ?? 0;
  const canCustomizeStyle = userLevel >= 1;
  const canUseCoverLetter = userLevel >= 2;

  return (
    <div className="space-y-4 pb-24 lg:pb-8">
      {/* Document Mode */}
      <div className="clay-card rounded-[28px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1e1d] flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#ff572f]" /> Document View
          </h3>
          {!canUseCoverLetter && (
            <button
              type="button"
              onClick={() => onOpenPricing('higher')}
              className="clay-inset text-[10px] font-bold text-[#ff572f] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 cursor-pointer"
            >
              <Lock className="w-3 h-3" /> Tier 2
            </button>
          )}
        </div>

        <div className="clay-inset p-1.5 rounded-full grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onChangeViewMode('resume')}
            className={`py-2 px-3 rounded-full text-xs font-bold cursor-pointer ${
              viewMode === 'resume' ? 'clay-coral-btn' : 'text-[#4e5854]'
            }`}
          >
            Resume Sheet
          </button>
          <button
            type="button"
            onClick={() => {
              if (!canUseCoverLetter) {
                onOpenPricing('higher');
                return;
              }
              onChangeViewMode('cover-letter');
            }}
            className={`py-2 px-3 rounded-full text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1 ${
              viewMode === 'cover-letter' ? 'clay-coral-btn' : 'text-[#4e5854]'
            }`}
          >
            {!canUseCoverLetter && <Lock className="w-3 h-3" />}
            Cover Letter
          </button>
        </div>

        {viewMode === 'cover-letter' && canUseCoverLetter && (
          <div className="pt-2 space-y-2 border-t border-white/60">
            <input
              type="text"
              value={resume.coverLetter?.recipientName || ''}
              onChange={(e) =>
                onChangeResume({
                  ...resume,
                  coverLetter: { ...(resume.coverLetter || {}), recipientName: e.target.value },
                })
              }
              placeholder="Recipient (e.g., Hiring Manager)"
              className="clay-input w-full px-3.5 py-2 text-xs rounded-xl"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={resume.coverLetter?.companyName || ''}
                onChange={(e) =>
                  onChangeResume({
                    ...resume,
                    coverLetter: { ...(resume.coverLetter || {}), companyName: e.target.value },
                  })
                }
                placeholder="Target Company"
                className="clay-input px-3.5 py-2 text-xs rounded-xl"
              />
              <input
                type="text"
                value={resume.coverLetter?.roleTitle || ''}
                onChange={(e) =>
                  onChangeResume({
                    ...resume,
                    coverLetter: { ...(resume.coverLetter || {}), roleTitle: e.target.value },
                  })
                }
                placeholder="Role Applied For"
                className="clay-input px-3.5 py-2 text-xs rounded-xl"
              />
            </div>
            <textarea
              rows={4}
              value={resume.coverLetter?.body || ''}
              onChange={(e) =>
                onChangeResume({
                  ...resume,
                  coverLetter: { ...(resume.coverLetter || {}), body: e.target.value },
                })
              }
              placeholder="Custom cover letter paragraph..."
              className="clay-input w-full p-3 text-xs rounded-2xl"
            />
          </div>
        )}
      </div>

      {/* Font Pairing */}
      <div className="clay-card rounded-[28px] p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1e1d] flex items-center gap-1.5">
          <Type className="w-4 h-4 text-[#ff572f]" /> ATS-Safe Font Pairing
        </h3>
        <select
          value={design.fontFamily || 'Inter'}
          onChange={(e) => onChangeDesign({ ...design, fontFamily: e.target.value })}
          className="clay-input w-full px-3.5 py-2.5 text-sm rounded-2xl font-semibold"
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {/* Heading Color (Available on All Tiers) */}
      <div className="clay-card rounded-[28px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1e1d] flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-[#ff572f]" /> Heading Color
          </h3>
          {design.headingColor && (
            <button
              type="button"
              onClick={() => onChangeDesign({ ...design, headingColor: '' })}
              className="clay-inset px-2.5 py-0.5 rounded-full text-[10px] font-bold text-[#4e5854] cursor-pointer"
            >
              Reset Auto
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_SWATCHES.map((swatch) => {
            const active = design.headingColor === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                title={swatch.name}
                onClick={() => onChangeDesign({ ...design, headingColor: swatch.hex })}
                className={`w-8 h-8 rounded-full border-2 border-white shadow-md transition cursor-pointer ${
                  active ? 'scale-115 ring-2 ring-offset-2 ring-[#ff572f]' : ''
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
          <input
            type="color"
            value={design.headingColor || design.accentColor || '#0f172a'}
            onChange={(e) => onChangeDesign({ ...design, headingColor: e.target.value })}
            className="w-8 h-8 rounded-full cursor-pointer border-2 border-white overflow-hidden"
            title="Custom Heading Color"
          />
        </div>
      </div>

      {/* Accent Color Swatches */}
      <div className="clay-card rounded-[28px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1e1d] flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-[#ff572f]" /> Accent Color
          </h3>
          {!canCustomizeStyle && (
            <button
              type="button"
              onClick={() => onOpenPricing('medium')}
              className="clay-inset text-[10px] font-bold text-[#ff572f] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 cursor-pointer"
            >
              <Lock className="w-3 h-3" /> Tier 1+
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_SWATCHES.map((swatch) => {
            const active = design.accentColor === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                title={swatch.name}
                onClick={() => {
                  if (!canCustomizeStyle) {
                    onOpenPricing('medium');
                    return;
                  }
                  onChangeDesign({ ...design, accentColor: swatch.hex });
                }}
                className={`w-8 h-8 rounded-full border-2 border-white shadow-md transition cursor-pointer ${
                  active ? 'scale-115 ring-2 ring-offset-2 ring-[#ff572f]' : ''
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
          <input
            type="color"
            value={design.accentColor || '#059669'}
            onChange={(e) => {
              if (!canCustomizeStyle) {
                onOpenPricing('medium');
                return;
              }
              onChangeDesign({ ...design, accentColor: e.target.value });
            }}
            className="w-8 h-8 rounded-full cursor-pointer border-2 border-white overflow-hidden"
          />
        </div>
      </div>

      {/* Typography Sliders & Margins */}
      <div className="clay-card rounded-[28px] p-4 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1e1d] flex items-center gap-1.5">
          <Maximize2 className="w-4 h-4 text-[#ff572f]" /> Spacing & Paper Size
        </h3>

        <div>
          <div className="flex justify-between text-xs font-bold text-[#4e5854] mb-1">
            <span>Font Size</span>
            <span className="tabular-nums">{design.fontSize || 10.2} pt</span>
          </div>
          <input
            type="range"
            min="8.8"
            max="11.8"
            step="0.2"
            value={design.fontSize || 10.2}
            onChange={(e) => onChangeDesign({ ...design, fontSize: parseFloat(e.target.value) })}
            className="w-full accent-[#ff572f]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold text-[#4e5854] mb-1">
            <span>Line Spacing</span>
            <span className="tabular-nums">{design.lineSpacing || 1.42}x</span>
          </div>
          <input
            type="range"
            min="1.15"
            max="1.65"
            step="0.05"
            value={design.lineSpacing || 1.42}
            onChange={(e) => onChangeDesign({ ...design, lineSpacing: parseFloat(e.target.value) })}
            className="w-full accent-[#ff572f]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#4e5854] mb-1.5">Margin Preset</label>
          <div className="clay-inset p-1 rounded-full grid grid-cols-3 gap-1">
            {Object.entries(MARGIN_PRESETS).map(([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (!canCustomizeStyle && key !== 'standard') {
                    onOpenPricing('medium');
                    return;
                  }
                  onChangeDesign({ ...design, marginPreset: key });
                }}
                className={`py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  (design.marginPreset || 'standard') === key ? 'clay-coral-btn' : 'text-[#4e5854]'
                }`}
              >
                {val.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/60">
          <span className="text-xs font-bold text-[#1a1e1d]">Paper Format</span>
          <div className="clay-inset p-1 rounded-full flex gap-1">
            {['A4', 'Letter'].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onChangeDesign({ ...design, pageSize: size })}
                className={`px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                  (design.pageSize || 'A4') === size ? 'clay-coral-btn' : 'text-[#4e5854]'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/60">
          <span className="text-xs font-bold text-[#1a1e1d] inline-flex items-center gap-1.5">
            <QrCode className="w-3.5 h-3.5 text-[#ff572f]" />
            Portfolio QR Code
          </span>
          <button
            type="button"
            onClick={() => {
              if (!canUseCoverLetter) {
                onOpenPricing('higher');
                return;
              }
              onChangeDesign({ ...design, showQR: !design.showQR });
            }}
            className={`px-3.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
              design.showQR ? 'clay-coral-btn' : 'clay-btn text-[#4e5854]'
            }`}
          >
            {design.showQR ? 'Enabled' : canUseCoverLetter ? 'Off' : 'Tier 2'}
          </button>
        </div>
      </div>

      <div className="clay-inset rounded-2xl p-3.5 text-xs text-[#4e5854] flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-[#ff572f] shrink-0 mt-0.5" />
        <span>
          <strong>ATS Tip:</strong> Stick to Arial, Calibri, Inter, or Georgia between 9.5pt–11pt for crisp PDF text extraction.
        </span>
      </div>
    </div>
  );
}

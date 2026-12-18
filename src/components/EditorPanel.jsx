import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Sparkles,
  Wand2,
  FolderOpen,
  Save,
  User,
  Briefcase,
  GraduationCap,
  Code2,
  Layers,
  Award,
  Languages,
  Check,
  X,
  Palette,
} from 'lucide-react';
import { BULLET_SUGGESTIONS, METRIC_TEMPLATE } from '../data/sampleData';
import { ACCENT_SWATCHES } from '../data/templates';
import { enhanceBulletText } from '../utils/bulletEnhancer';

const SECTION_ICONS = {
  summary: User,
  experience: Briefcase,
  education: GraduationCap,
  skills: Code2,
  projects: Layers,
  certifications: Award,
  languages: Languages,
};

const CUSTOM_SECTION_PRESETS = ['Awards', 'Volunteer Work', 'Publications', 'References', 'Achievements'];

export default function EditorPanel({
  resume,
  onChange,
  onLoadSample,
  savedVersions,
  onSaveVersion,
  onLoadVersion,
  onDeleteVersion,
  unlockedTier,
  design,
  onChangeDesign,
}) {
  const [expandedSections, setExpandedSections] = useState(() => {
    const init = { personal: true };
    (resume.sections || []).forEach((s, idx) => {
      if (idx < 4) init[s.id] = true;
    });
    return init;
  });
  const [dragIndex, setDragIndex] = useState(null);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [showAddSection, setShowAddSection] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [skillInput, setSkillInput] = useState({});
  const [suggestionMenuFor, setSuggestionMenuFor] = useState(null);
  const [savedNotice, setSavedNotice] = useState('');

  const toggleExpand = (id) =>
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));

  const updateField = (field, value) => {
    onChange({ ...resume, [field]: value });
  };

  const updateSection = (secId, updater) => {
    onChange({
      ...resume,
      sections: (resume.sections || []).map((s) => (s.id === secId ? updater(s) : s)),
    });
  };

  const moveSection = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= resume.sections.length) return;
    const next = [...resume.sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ ...resume, sections: next });
  };

  const handleDropSection = (targetIndex) => {
    if (dragIndex === null || dragIndex === targetIndex) return;
    const next = [...resume.sections];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    onChange({ ...resume, sections: next });
    setDragIndex(null);
  };

  const addCustomSection = (title) => {
    const clean = (title || newSectionTitle).trim();
    if (!clean) return;
    const id = `sec-custom-${Date.now()}`;
    const newSec = {
      id,
      type: 'custom',
      title: clean,
      hidden: false,
      items: [
        {
          id: `item-${Date.now()}`,
          name: clean,
          issuer: '',
          startDate: '',
          endDate: '',
          bullets: ['Add your highlight or accomplishment here.'],
        },
      ],
    };
    onChange({ ...resume, sections: [...(resume.sections || []), newSec] });
    setExpandedSections((prev) => ({ ...prev, [id]: true }));
    setNewSectionTitle('');
    setShowAddSection(false);
  };

  const removeSection = (secId) => {
    onChange({
      ...resume,
      sections: (resume.sections || []).filter((s) => s.id !== secId),
    });
  };

  const addEntry = (secId, secType) => {
    const blank =
      secType === 'experience'
        ? { id: `exp-${Date.now()}`, role: '', company: '', location: '', startDate: '', endDate: 'Present', bullets: [''] }
        : secType === 'education'
        ? { id: `edu-${Date.now()}`, degree: '', school: '', startDate: '', endDate: '', bullets: [] }
        : { id: `item-${Date.now()}`, name: '', issuer: '', startDate: '', endDate: '', bullets: [''] };

    updateSection(secId, (sec) => ({
      ...sec,
      hidden: false,
      items: [...(sec.items || []), blank],
    }));
  };

  const moveEntry = (secId, idx, delta) => {
    updateSection(secId, (sec) => {
      const items = [...(sec.items || [])];
      const target = idx + delta;
      if (target < 0 || target >= items.length) return sec;
      const [moved] = items.splice(idx, 1);
      items.splice(target, 0, moved);
      return { ...sec, items };
    });
  };

  const updateEntry = (secId, idx, patch) => {
    updateSection(secId, (sec) => ({
      ...sec,
      items: sec.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };

  const removeEntry = (secId, idx) => {
    updateSection(secId, (sec) => ({
      ...sec,
      items: sec.items.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveSnapshot = async () => {
    const name = window.prompt('Name this resume version:', resume.versionName || resume.title || 'My Resume v1');
    if (!name) return;
    await onSaveVersion(name);
    setSavedNotice(`Saved "${name}"`);
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-8">
      {/* Quick Action Bar */}
      <div className="clay-card-sm rounded-[22px] p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onLoadSample('pro')}
            className="clay-btn px-3 py-1.5 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#ff572f]" /> Pro Sample
          </button>
          <button
            type="button"
            onClick={() => onLoadSample('fresher')}
            className="clay-btn px-3 py-1.5 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer"
          >
            Fresher Sample
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="clay-coral-btn px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={() => setShowVersions((v) => !v)}
            className="clay-btn px-3 py-1.5 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer inline-flex items-center gap-1"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#ff572f]" /> ({savedVersions.length})
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="clay-coral-btn px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5" /> {savedNotice}
        </div>
      )}

      {/* Quick Main Heading Color Control */}
      {design && onChangeDesign && (
        <div className="clay-card-sm rounded-[22px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#1a1e1d] inline-flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#ff572f]" />
            Heading Color
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeDesign({ ...design, headingColor: '' })}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                !design.headingColor ? 'clay-coral-btn' : 'clay-inset text-[#4e5854]'
              }`}
            >
              Auto
            </button>
            {ACCENT_SWATCHES.slice(0, 6).map((swatch) => {
              const active = design.headingColor === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  title={swatch.name}
                  onClick={() => onChangeDesign({ ...design, headingColor: swatch.hex })}
                  className={`w-6 h-6 rounded-full border-2 border-white shadow-sm transition cursor-pointer ${
                    active ? 'scale-115 ring-2 ring-offset-1 ring-[#ff572f]' : ''
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
            <input
              type="color"
              title="Custom Heading Color"
              value={design.headingColor || design.accentColor || '#0f172a'}
              onChange={(e) => onChangeDesign({ ...design, headingColor: e.target.value })}
              className="w-6 h-6 rounded-full cursor-pointer border border-white overflow-hidden"
            />
          </div>
        </div>
      )}

      {/* Saved Versions Drawer */}
      {showVersions && (
        <div className="clay-dark-well rounded-[26px] p-4 text-white space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#ff8559]">
              Saved Resume Versions (IndexedDB)
            </h4>
            <button
              type="button"
              onClick={() => setShowVersions(false)}
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {savedVersions.length === 0 ? (
            <p className="text-xs text-white/65">
              No snapshots saved yet. Click Save to store role-specific copies locally.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
              {savedVersions.map((ver) => (
                <div
                  key={ver.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-white/10 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold truncate">{ver.versionName}</p>
                    <p className="text-[10px] text-white/50">
                      {new Date(ver.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadVersion(ver);
                        setShowVersions(false);
                      }}
                      className="clay-coral-btn px-3 py-1 rounded-full font-bold cursor-pointer"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteVersion(ver.id)}
                      className="p-1.5 rounded-full text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Personal Details Card */}
      <div className="clay-card rounded-[28px] overflow-hidden">
        <button
          type="button"
          onClick={() => toggleExpand('personal')}
          className="w-full px-4 py-3.5 flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center gap-2.5 text-sm font-extrabold text-[#1a1e1d]">
            <span className="clay-inset w-8 h-8 rounded-xl flex items-center justify-center text-[#ff572f]">
              <User className="w-4 h-4" />
            </span>
            Contact & Header Details
          </span>
          <span className="clay-inset px-3 py-1 rounded-full text-[11px] font-bold text-[#69736f]">
            {expandedSections.personal ? 'Hide' : 'Edit'}
          </span>
        </button>

        {expandedSections.personal && (
          <div className="p-4 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={resume.fullName || ''}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Aarav Mehta"
                className="clay-input w-full px-3.5 py-2 text-sm rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                Target Job Title
              </label>
              <input
                type="text"
                value={resume.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Senior Frontend Engineer"
                className="clay-input w-full px-3.5 py-2 text-sm rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                Email *
              </label>
              <input
                type="email"
                value={resume.email || ''}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
                className="clay-input w-full px-3.5 py-2 text-sm rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                Phone *
              </label>
              <input
                type="tel"
                value={resume.phone || ''}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+91 98765 43210"
                className="clay-input w-full px-3.5 py-2 text-sm rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                Location (City, State)
              </label>
              <input
                type="text"
                value={resume.location || ''}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="Bengaluru, India"
                className="clay-input w-full px-3.5 py-2 text-sm rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                LinkedIn URL
              </label>
              <input
                type="text"
                value={resume.linkedin || ''}
                onChange={(e) => updateField('linkedin', e.target.value)}
                placeholder="linkedin.com/in/yourname"
                className="clay-input w-full px-3.5 py-2 text-sm rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                GitHub / Portfolio URL
              </label>
              <input
                type="text"
                value={resume.portfolio || ''}
                onChange={(e) => updateField('portfolio', e.target.value)}
                placeholder="github.com/yourhandle or yoursite.dev"
                className="clay-input w-full px-3.5 py-2 text-sm rounded-xl"
              />
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Draggable Sections */}
      <div className="space-y-3.5">
        {(resume.sections || []).map((section, secIndex) => {
          const Icon = SECTION_ICONS[section.type] || Layers;
          const isOpen = !!expandedSections[section.id];

          return (
            <div
              key={section.id}
              draggable
              onDragStart={() => setDragIndex(secIndex)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDropSection(secIndex)}
              className={`clay-card rounded-[28px] overflow-hidden transition ${
                section.hidden ? 'opacity-65' : ''
              } ${dragIndex === secIndex ? 'ring-2 ring-[#ff572f]' : ''}`}
            >
              {/* Section Header */}
              <div className="px-3.5 py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="hidden sm:inline-flex text-[#8d9692] cursor-grab">
                    <GripVertical className="w-4 h-4" />
                  </span>
                  <span className="clay-inset w-7 h-7 rounded-xl flex items-center justify-center text-[#ff572f] shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={section.title}
                    onChange={(e) =>
                      updateSection(section.id, (s) => ({ ...s, title: e.target.value }))
                    }
                    className="font-bold text-sm text-[#1a1e1d] bg-transparent border-b border-transparent hover:border-[#b9c2be] focus:border-[#ff572f] focus:outline-none min-w-0 flex-1 px-1"
                  />
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveSection(secIndex, -1)}
                    disabled={secIndex === 0}
                    className="clay-btn w-7 h-7 rounded-lg flex items-center justify-center text-[#4e5854] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(secIndex, 1)}
                    disabled={secIndex === resume.sections.length - 1}
                    className="clay-btn w-7 h-7 rounded-lg flex items-center justify-center text-[#4e5854] disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(section.id, (s) => ({ ...s, hidden: !s.hidden }))
                    }
                    className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
                      section.hidden ? 'clay-inset text-[#69736f]' : 'clay-coral-btn'
                    }`}
                  >
                    {section.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  {section.type === 'custom' && (
                    <button
                      type="button"
                      onClick={() => removeSection(section.id)}
                      className="clay-btn w-7 h-7 rounded-lg flex items-center justify-center text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleExpand(section.id)}
                    className="clay-inset px-2.5 py-1 rounded-full text-[11px] font-bold text-[#1a1e1d] cursor-pointer"
                  >
                    {isOpen ? 'Hide' : 'Edit'}
                  </button>
                </div>
              </div>

              {/* Section Body */}
              {isOpen && (
                <div className="p-4 pt-1 space-y-3">
                  {section.type === 'summary' && (
                    <textarea
                      rows={4}
                      value={section.content || ''}
                      onChange={(e) =>
                        updateSection(section.id, (s) => ({ ...s, content: e.target.value }))
                      }
                      placeholder="Write a concise 2-3 sentence summary highlighting years of experience, core skills, and 1 measurable achievement..."
                      className="clay-input w-full p-3.5 text-sm rounded-2xl"
                    />
                  )}

                  {(section.type === 'skills' || section.type === 'languages') && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {(section.items || []).map((skill, idx) => (
                          <span
                            key={idx}
                            className="clay-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-[#1a1e1d]"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(section.id, (s) => ({
                                  ...s,
                                  items: s.items.filter((_, i) => i !== idx),
                                }))
                              }
                              className="text-[#69736f] hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={skillInput[section.id] || ''}
                          onChange={(e) =>
                            setSkillInput((p) => ({ ...p, [section.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const val = (skillInput[section.id] || '').trim();
                              if (!val) return;
                              const parts = val.split(',').map((p) => p.trim()).filter(Boolean);
                              updateSection(section.id, (s) => ({
                                ...s,
                                items: Array.from(new Set([...(s.items || []), ...parts])),
                              }));
                              setSkillInput((p) => ({ ...p, [section.id]: '' }));
                            }
                          }}
                          placeholder="Type skills separated by comma & Enter..."
                          className="clay-input flex-1 px-3.5 py-2 text-sm rounded-full"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const val = (skillInput[section.id] || '').trim();
                            if (!val) return;
                            const parts = val.split(',').map((p) => p.trim()).filter(Boolean);
                            updateSection(section.id, (s) => ({
                              ...s,
                              items: Array.from(new Set([...(s.items || []), ...parts])),
                            }));
                            setSkillInput((p) => ({ ...p, [section.id]: '' }));
                          }}
                          className="clay-coral-btn px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}

                  {section.type !== 'summary' &&
                    section.type !== 'skills' &&
                    section.type !== 'languages' && (
                      <div className="space-y-3">
                        {(section.items || []).map((item, idx) => {
                          const entryObj = typeof item === 'string' ? { name: item, bullets: [] } : item;
                          const isExp = section.type === 'experience';
                          const isEdu = section.type === 'education';

                          return (
                            <div key={entryObj.id || idx} className="clay-inset rounded-2xl p-3.5 space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#69736f]">
                                  Entry #{idx + 1}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => moveEntry(section.id, idx, -1)}
                                    disabled={idx === 0}
                                    className="clay-btn p-1 rounded-lg text-[#4e5854] disabled:opacity-30 cursor-pointer"
                                  >
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveEntry(section.id, idx, 1)}
                                    disabled={idx === section.items.length - 1}
                                    className="clay-btn p-1 rounded-lg text-[#4e5854] disabled:opacity-30 cursor-pointer"
                                  >
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeEntry(section.id, idx)}
                                    className="clay-btn p-1 rounded-lg text-rose-600 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={isExp ? entryObj.role || '' : isEdu ? entryObj.degree || '' : entryObj.name || ''}
                                  onChange={(e) =>
                                    updateEntry(
                                      section.id,
                                      idx,
                                      isExp ? { role: e.target.value } : isEdu ? { degree: e.target.value } : { name: e.target.value }
                                    )
                                  }
                                  placeholder={isExp ? 'Job Title' : isEdu ? 'Degree' : 'Title / Name'}
                                  className="clay-input px-3 py-1.5 text-sm rounded-xl font-semibold"
                                />
                                <input
                                  type="text"
                                  value={isExp ? entryObj.company || '' : isEdu ? entryObj.school || '' : entryObj.issuer || ''}
                                  onChange={(e) =>
                                    updateEntry(
                                      section.id,
                                      idx,
                                      isExp ? { company: e.target.value } : isEdu ? { school: e.target.value } : { issuer: e.target.value }
                                    )
                                  }
                                  placeholder={isExp ? 'Company' : isEdu ? 'School / College' : 'Organization'}
                                  className="clay-input px-3 py-1.5 text-sm rounded-xl"
                                />
                                <input
                                  type="text"
                                  value={entryObj.startDate || ''}
                                  onChange={(e) => updateEntry(section.id, idx, { startDate: e.target.value })}
                                  placeholder="Start (06/2022)"
                                  className="clay-input px-3 py-1.5 text-xs rounded-xl"
                                />
                                <input
                                  type="text"
                                  value={entryObj.endDate || ''}
                                  onChange={(e) => updateEntry(section.id, idx, { endDate: e.target.value })}
                                  placeholder="End (Present)"
                                  className="clay-input px-3 py-1.5 text-xs rounded-xl"
                                />
                              </div>

                              <div className="space-y-1.5 pt-1">
                                {(entryObj.bullets || []).map((bullet, bIdx) => (
                                  <div key={bIdx} className="flex items-start gap-1.5">
                                    <textarea
                                      rows={2}
                                      value={bullet}
                                      onChange={(e) => {
                                        const nextBullets = [...(entryObj.bullets || [])];
                                        nextBullets[bIdx] = e.target.value;
                                        updateEntry(section.id, idx, { bullets: nextBullets });
                                      }}
                                      placeholder="Action verb + task + measurable result (%)..."
                                      className="clay-input flex-1 px-3 py-1.5 text-xs rounded-xl resize-none"
                                    />
                                    <button
                                      type="button"
                                      title={unlockedTier === 'ultimate' ? 'AI Enhance Bullet' : 'Enhance Bullet'}
                                      onClick={() => {
                                        const nextBullets = [...(entryObj.bullets || [])];
                                        nextBullets[bIdx] = enhanceBulletText(bullet, bIdx);
                                        updateEntry(section.id, idx, { bullets: nextBullets });
                                      }}
                                      className="clay-coral-btn p-2 rounded-xl cursor-pointer shrink-0"
                                    >
                                      <Wand2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextBullets = (entryObj.bullets || []).filter((_, i) => i !== bIdx);
                                        updateEntry(section.id, idx, { bullets: nextBullets });
                                      }}
                                      className="clay-btn p-2 rounded-xl text-[#69736f] hover:text-rose-600 cursor-pointer shrink-0"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))}

                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateEntry(section.id, idx, {
                                        bullets: [...(entryObj.bullets || []), ''],
                                      })
                                    }
                                    className="clay-btn px-3 py-1 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Plus className="w-3 h-3" /> Bullet
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateEntry(section.id, idx, {
                                        bullets: [...(entryObj.bullets || []), METRIC_TEMPLATE],
                                      })
                                    }
                                    className="clay-coral-btn px-3 py-1 rounded-full text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Sparkles className="w-3 h-3" /> Add Metric
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSuggestionMenuFor(
                                        suggestionMenuFor === `${section.id}-${idx}` ? null : `${section.id}-${idx}`
                                      )
                                    }
                                    className="clay-btn px-3 py-1 rounded-full text-xs font-bold text-[#ff572f] cursor-pointer"
                                  >
                                    Role Ideas
                                  </button>
                                </div>

                                {suggestionMenuFor === `${section.id}-${idx}` && (
                                  <div className="clay-card-sm mt-2 p-3 rounded-2xl space-y-2">
                                    <p className="text-[10px] font-bold text-[#69736f] uppercase">
                                      Tap a bullet template to insert:
                                    </p>
                                    {Object.entries(BULLET_SUGGESTIONS).map(([group, list]) => (
                                      <div key={group} className="space-y-1">
                                        <p className="text-[10px] font-bold uppercase text-[#ff572f]">{group}</p>
                                        {list.map((sug, sIdx) => (
                                          <button
                                            key={sIdx}
                                            type="button"
                                            onClick={() => {
                                              updateEntry(section.id, idx, {
                                                bullets: [...(entryObj.bullets || []), sug.text],
                                              });
                                              setSuggestionMenuFor(null);
                                            }}
                                            className="w-full text-left p-2 rounded-xl hover:bg-white/60 text-xs text-[#1a1e1d] cursor-pointer block"
                                          >
                                            <span className="font-bold">{sug.label}: </span>
                                            {sug.text}
                                          </button>
                                        ))}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => addEntry(section.id, section.type)}
                          className="clay-btn w-full py-2.5 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer inline-flex items-center justify-center gap-1.5"
                        >
                          <Plus className="w-4 h-4 text-[#ff572f]" /> Add {section.title} Entry
                        </button>
                      </div>
                    )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Custom Section */}
      {!showAddSection ? (
        <button
          type="button"
          onClick={() => setShowAddSection(true)}
          className="clay-btn w-full py-3.5 rounded-full text-[#1a1e1d] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#ff572f]" /> Add Custom Section
        </button>
      ) : (
        <div className="clay-card rounded-[28px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#ff572f]">
              Add Custom Section
            </h4>
            <button
              type="button"
              onClick={() => setShowAddSection(false)}
              className="text-[#69736f] hover:text-[#1a1e1d] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CUSTOM_SECTION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => addCustomSection(preset)}
                className="clay-btn px-3 py-1 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer"
              >
                + {preset}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="Custom section title..."
              className="clay-input flex-1 px-3.5 py-2 text-sm rounded-full"
            />
            <button
              type="button"
              onClick={() => addCustomSection()}
              className="clay-coral-btn px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
            >
              Create
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

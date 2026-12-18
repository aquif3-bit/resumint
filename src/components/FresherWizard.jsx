import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Rocket,
  Sparkles,
  GraduationCap,
  Briefcase,
  User,
  MapPin,
  Mail,
} from 'lucide-react';
import { buildFresherResumeFromAnswers } from '../utils/bulletEnhancer';

const EDUCATION_LEVELS = ['10th Pass', '12th Pass', 'Diploma', 'Graduate', 'Postgraduate'];

const INFORMAL_WORK_CHIPS = [
  'School/College Projects',
  'Helped in Family Shop/Business',
  'Volunteered at Events',
  'Online Courses/YouTube Learning',
  'Freelance/Side Hustle',
  'None yet — just eager to start!',
];

const SKILL_CHIPS = [
  'MS Excel',
  'Communication',
  'Customer Service',
  'Fast Learner',
  'Canva/Design',
  'Typing',
  'Coding',
  'Data Entry',
  'Time Management',
  'Teamwork',
  'Social Media',
  'Problem Solving',
];

const JOB_ROLE_CHIPS = [
  'Customer Support Associate',
  'Sales & Retail Executive',
  'Data Entry / Back Office',
  'Junior Software / IT Intern',
  'Digital Marketing / Social Media',
  'Graphic Design Intern',
  'Operations / Logistics Trainee',
];

export default function FresherWizard({ onComplete, onBack }) {
  const [step, setStep] = useState(0);
  const [customSkill, setCustomSkill] = useState('');
  const [answers, setAnswers] = useState({
    fullName: '',
    location: '',
    email: '',
    phone: '',
    educationLevel: 'Graduate',
    schoolName: '',
    stream: '',
    passingYear: '2025',
    marks: '',
    informalWork: [],
    informalDetails: '',
    skills: ['Communication', 'Fast Learner', 'MS Excel'],
    targetRole: '',
  });

  const totalSteps = 8;

  const update = (field, val) => setAnswers((prev) => ({ ...prev, [field]: val }));

  const toggleChip = (field, chip) => {
    setAnswers((prev) => {
      const current = prev[field] || [];
      if (field === 'informalWork') {
        if (chip.startsWith('None yet')) {
          return { ...prev, informalWork: current.includes(chip) ? [] : [chip] };
        }
        const withoutNone = current.filter((c) => !c.startsWith('None yet'));
        const exists = withoutNone.includes(chip);
        return {
          ...prev,
          informalWork: exists ? withoutNone.filter((c) => c !== chip) : [...withoutNone, chip],
        };
      }
      const exists = current.includes(chip);
      return {
        ...prev,
        [field]: exists ? current.filter((c) => c !== chip) : [...current, chip],
      };
    });
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!answers.skills.includes(trimmed)) {
      update('skills', [...answers.skills, trimmed]);
    }
    setCustomSkill('');
  };

  const canProceed = () => {
    if (step === 0) return answers.fullName.trim().length >= 2;
    if (step === 1) return answers.location.trim().length >= 2;
    if (step === 2) return answers.email.trim().includes('@') || answers.phone.trim().length >= 7;
    if (step === 4) return answers.schoolName.trim().length >= 2;
    if (step === 7) return answers.targetRole.trim().length >= 2;
    return true;
  };

  const handleFinish = () => {
    const resume = buildFresherResumeFromAnswers(answers);
    onComplete(resume);
  };

  const progress = Math.round(((step + 1) / totalSteps) * 100);

  return (
    <div className="min-h-screen clay-canvas text-[#1a1e1d] flex flex-col py-5 px-4">
      {/* Top Bar */}
      <header className="max-w-2xl w-full mx-auto clay-card rounded-full px-4 py-2.5 flex items-center justify-between gap-3 sticky top-4 z-20">
        <button
          type="button"
          onClick={step === 0 ? onBack : () => setStep((s) => s - 1)}
          className="clay-btn px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs font-bold text-[#1a1e1d] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {step === 0 ? 'Hub' : 'Back'}
        </button>

        <div className="flex items-center gap-2">
          <Rocket className="w-4 h-4 text-[#ff572f]" />
          <span className="text-xs font-bold text-[#1a1e1d]">
            Step {step + 1} / {totalSteps}
          </span>
        </div>

        <span className="clay-inset px-3 py-1 rounded-full text-xs font-extrabold text-[#ff572f] tabular-nums">
          {progress}%
        </span>
      </header>

      {/* Recessed Progress Pill */}
      <div className="max-w-2xl w-full mx-auto mt-4 px-2">
        <div className="clay-inset-deep h-3 rounded-full p-0.5 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#ff8559] to-[#ff4f28] transition-all duration-300 shadow-[0_0_12px_rgba(255,86,44,0.45)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Main Conversational Clay Card */}
      <main className="flex-1 max-w-2xl w-full mx-auto py-6 flex flex-col justify-center">
        <div className="clay-card rounded-[34px] p-6 sm:p-8 animate-clay-emerge">
          {step === 0 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <User className="w-3.5 h-3.5" /> Let’s start easy
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                What’s your full name?
              </h2>
              <p className="text-sm text-[#69736f]">
                Use the name you want hiring managers to see at the top of your resume.
              </p>
              <input
                type="text"
                autoFocus
                value={answers.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && canProceed() && setStep(1)}
                placeholder="e.g., Priya Nair"
                className="clay-input w-full px-4 py-3.5 text-base rounded-2xl"
              />
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <MapPin className="w-3.5 h-3.5" /> Location
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                Where do you live (City, State)?
              </h2>
              <p className="text-sm text-[#69736f]">
                Just your city and state keeps your privacy safe and helps local recruiters find you.
              </p>
              <input
                type="text"
                autoFocus
                value={answers.location}
                onChange={(e) => update('location', e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && canProceed() && setStep(2)}
                placeholder="e.g., Kochi, Kerala"
                className="clay-input w-full px-4 py-3.5 text-base rounded-2xl"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {['Bengaluru, Karnataka', 'Mumbai, Maharashtra', 'Delhi NCR', 'Chennai, Tamil Nadu', 'Hyderabad, Telangana'].map(
                  (city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => update('location', city)}
                      className="clay-btn px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#1a1e1d] cursor-pointer"
                    >
                      {city}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <Mail className="w-3.5 h-3.5" /> Contact Info
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                What’s your email address and phone number?
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#69736f] mb-1">Email Address</label>
                  <input
                    type="email"
                    autoFocus
                    value={answers.email}
                    onChange={(e) => update('email', e.target.value)}
                    placeholder="e.g., priya.nair@email.com"
                    className="clay-input w-full px-4 py-3 text-base rounded-2xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#69736f] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={answers.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="e.g., +91 98765 43210"
                    className="clay-input w-full px-4 py-3 text-base rounded-2xl"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <GraduationCap className="w-3.5 h-3.5" /> Qualification
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                Until which school or college have you passed?
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {EDUCATION_LEVELS.map((lvl) => {
                  const selected = answers.educationLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => update('educationLevel', lvl)}
                      className={`p-4 rounded-2xl text-left font-bold text-sm flex items-center justify-between cursor-pointer ${
                        selected ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                      }`}
                    >
                      <span>{lvl}</span>
                      {selected && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <GraduationCap className="w-3.5 h-3.5" /> Education Details
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                Where did you study and what did you study?
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#69736f] mb-1">School / College Name *</label>
                  <input
                    type="text"
                    autoFocus
                    value={answers.schoolName}
                    onChange={(e) => update('schoolName', e.target.value)}
                    placeholder="e.g., St. Xavier's College"
                    className="clay-input w-full px-4 py-3 text-sm rounded-2xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#69736f] mb-1">Stream / Degree / Course</label>
                  <input
                    type="text"
                    value={answers.stream}
                    onChange={(e) => update('stream', e.target.value)}
                    placeholder="e.g., B.Com, Science (PCM), BCA"
                    className="clay-input w-full px-4 py-3 text-sm rounded-2xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#69736f] mb-1">Passing Year</label>
                  <input
                    type="text"
                    value={answers.passingYear}
                    onChange={(e) => update('passingYear', e.target.value)}
                    placeholder="e.g., 2025"
                    className="clay-input w-full px-4 py-3 text-sm rounded-2xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#69736f] mb-1">Marks / CGPA (Optional)</label>
                  <input
                    type="text"
                    value={answers.marks}
                    onChange={(e) => update('marks', e.target.value)}
                    placeholder="e.g., 84% or 8.4 CGPA"
                    className="clay-input w-full px-4 py-3 text-sm rounded-2xl"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" /> Real-world hustle counts!
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                Have you ever worked on anything — even informally?
              </h2>
              <div className="flex flex-wrap gap-2.5 pt-1">
                {INFORMAL_WORK_CHIPS.map((chip) => {
                  const active = answers.informalWork.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => toggleChip('informalWork', chip)}
                      className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-1.5 ${
                        active ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {chip}
                    </button>
                  );
                })}
              </div>
              <div className="pt-2">
                <label className="block text-xs font-bold text-[#69736f] mb-1">
                  Add 1 short line about what you did (Optional)
                </label>
                <input
                  type="text"
                  value={answers.informalDetails}
                  onChange={(e) => update('informalDetails', e.target.value)}
                  placeholder="e.g., Managed billing and stock records for 200+ items daily"
                  className="clay-input w-full px-4 py-3 text-sm rounded-2xl"
                />
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" /> Your Strengths
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                What are you good at?
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {Array.from(new Set([...SKILL_CHIPS, ...answers.skills])).map((skill) => {
                  const active = answers.skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleChip('skills', skill)}
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-1.5 ${
                        active ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {skill}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2.5 pt-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
                  placeholder="Add another skill (e.g., Tally, Python)..."
                  className="clay-input flex-1 px-4 py-2.5 text-sm rounded-full"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="clay-dark-well px-4 py-2.5 rounded-full text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#ff734a]" /> Add
                </button>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <div className="clay-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[#ff572f] text-xs font-bold">
                <Briefcase className="w-3.5 h-3.5" /> Final Step
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1a1e1d]">
                What kind of job are you hoping to get?
              </h2>
              <input
                type="text"
                autoFocus
                value={answers.targetRole}
                onChange={(e) => update('targetRole', e.target.value)}
                placeholder="e.g., Customer Support Associate"
                className="clay-input w-full px-4 py-3.5 text-base rounded-2xl"
              />
              <div className="flex flex-wrap gap-2">
                {JOB_ROLE_CHIPS.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => update('targetRole', role)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                      answers.targetRole === role ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 pt-5 border-t border-white/60 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={step === 0 ? onBack : () => setStep((s) => s - 1)}
              className="clay-btn px-5 py-2.5 rounded-full text-xs font-bold text-[#1a1e1d] cursor-pointer"
            >
              {step === 0 ? 'Cancel' : 'Back'}
            </button>

            {step < totalSteps - 1 ? (
              <button
                type="button"
                disabled={!canProceed()}
                onClick={() => setStep((s) => s + 1)}
                className={`px-6 py-3 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${
                  canProceed()
                    ? 'clay-coral-btn'
                    : 'clay-inset text-[#8c9692] cursor-not-allowed'
                }`}
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canProceed()}
                onClick={handleFinish}
                className={`px-6 py-3 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${
                  canProceed()
                    ? 'clay-coral-btn'
                    : 'clay-inset text-[#8c9692] cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" /> Mint My Fresher Resume
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

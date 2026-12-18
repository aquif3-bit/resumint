import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sparkles,
  PenLine,
  LayoutTemplate,
  Palette,
  ShieldCheck,
  Download,
  FileText,
  FileSpreadsheet,
  ZoomIn,
  ZoomOut,
  Maximize,
  Crown,
  ChevronDown,
  Home,
  Cloud,
  Lock,
  Bell,
  X,
} from 'lucide-react';
import WelcomeScreen from './components/WelcomeScreen';
import FresherWizard from './components/FresherWizard';
import ImportResumeFlow from './components/ImportResumeFlow';
import EditorPanel from './components/EditorPanel';
import TemplateGallery from './components/TemplateGallery';
import DesignControls from './components/DesignControls';
import AtsPanel from './components/AtsPanel';
import ResumeRenderer from './components/ResumeRenderer';
import PricingModal from './components/PricingModal';
import AdminPanel from './components/AdminPanel';
import InstallShortcutModal from './components/InstallShortcutModal';
import { TEMPLATES, TIER_LEVEL, getEffectiveTemplates } from './data/templates';
import {
  EMPTY_RESUME,
  SAMPLE_EXPERIENCED_RESUME,
  SAMPLE_FRESHER_RESUME,
} from './data/sampleData';
import { ATS_ENGINE } from './utils/atsEngine';
import {
  loadActiveResume,
  loadDesignSettings,
  saveDesignSettings,
  loadUnlockedTier,
  saveUnlockedTier,
  loadJobDescription,
  saveJobDescription,
  listResumeVersions,
  saveResumeVersion,
  deleteResumeVersion,
  CLOUD_SYNC,
} from './utils/storage';
import { loadAdminConfig, saveAdminConfig } from './utils/adminConfig';
import { exportPrintablePDF, exportPlainText, exportDOCX } from './utils/exportEngine';
import { useAnimatedNumber } from './utils/useAnimatedNumber';

export default function App() {
  const initialSaved = useMemo(() => loadActiveResume(), []);
  const [adminConfig, setAdminConfig] = useState(() => loadAdminConfig());
  const [isAdminRoute, setIsAdminRoute] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/admin' || window.location.hash === '#/admin';
  });

  const [screen, setScreen] = useState('welcome'); // 'welcome' | 'fresher' | 'import' | 'workspace'
  const [resume, setResume] = useState(() => initialSaved || SAMPLE_EXPERIENCED_RESUME);
  const [activeTab, setActiveTab] = useState('edit'); // Desktop: 'edit' | 'templates' | 'design' | 'ats'
  const [mobileTab, setMobileTab] = useState('edit'); // Mobile: 'edit' | 'templates' | 'preview' | 'ats' | 'design'
  const [design, setDesign] = useState(
    () =>
      loadDesignSettings() || {
        templateId: 'ats-ultimate-hybrid-precision',
        fontFamily: 'Inter',
        accentColor: '#059669',
        headingColor: '',
        fontSize: 10.2,
        lineSpacing: 1.42,
        marginPreset: 'standard',
        pageSize: 'A4',
        showQR: false,
      }
  );
  const [unlockedTier, setUnlockedTier] = useState(() => loadUnlockedTier() || 'free');
  const [jobDescription, setJobDescription] = useState(() => loadJobDescription() || '');
  const [savedVersions, setSavedVersions] = useState([]);
  const [viewMode, setViewMode] = useState('resume');

  // Zoom & Responsive Fit
  const [zoomMode, setZoomMode] = useState('fit');
  const [fitScale, setFitScale] = useState(0.65);
  const [mobileScale, setMobileScale] = useState(0.45);
  const [pinchStartDist, setPinchStartDist] = useState(null);
  const [pinchStartScale, setPinchStartScale] = useState(0.45);

  const desktopPreviewRef = useRef(null);
  const mobilePreviewRef = useRef(null);

  // Modals, Install Shortcut & Push Toast
  const [pricingOpen, setPricingOpen] = useState(false);
  const [highlightTier, setHighlightTier] = useState(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [syncBadge, setSyncBadge] = useState('Auto-saved');
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [activePushBanner, setActivePushBanner] = useState(null);

  // Fluid Watery Typing Wave Counter on Resume Sheet
  const [typingWaveKey, setTypingWaveKey] = useState(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setTypingWaveKey((k) => k + 1);
  }, [resume, design]);

  // Listen to browser URL changes for /admin
  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(window.location.pathname === '/admin' || window.location.hash === '#/admin');
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Capture PWA beforeinstallprompt for 1-tap Web Shortcut installation
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  // Persist admin config
  const handleUpdateAdminConfig = (nextConfig) => {
    setAdminConfig(nextConfig);
    saveAdminConfig(nextConfig);
  };

  // Effective templates with Admin Free/Paid overrides + custom uploaded themes applied live
  const effectiveTemplates = useMemo(
    () => getEffectiveTemplates(adminConfig.templateOverrides, adminConfig.customTemplates),
    [adminConfig.templateOverrides, adminConfig.customTemplates]
  );

  const activeTemplate = useMemo(() => {
    return effectiveTemplates.find((t) => t.id === design.templateId) || effectiveTemplates[0] || TEMPLATES[0];
  }, [effectiveTemplates, design.templateId]);

  const effectiveTemplate = useMemo(() => {
    const userLevel = TIER_LEVEL[unlockedTier] ?? 0;
    const tplLevel = TIER_LEVEL[activeTemplate.tier] ?? 0;
    if (userLevel < tplLevel) {
      return effectiveTemplates.find((t) => t.tier === 'free') || effectiveTemplates[0] || TEMPLATES[0];
    }
    return activeTemplate;
  }, [activeTemplate, unlockedTier, effectiveTemplates]);

  useEffect(() => {
    const timer = setTimeout(() => {
      CLOUD_SYNC.pushSnapshot(resume).then(() => {
        setSyncBadge(CLOUD_SYNC.isConfigured() ? 'Cloud Synced' : 'Auto-saved');
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [resume]);

  useEffect(() => {
    saveDesignSettings(design);
  }, [design]);

  useEffect(() => {
    saveUnlockedTier(unlockedTier);
  }, [unlockedTier]);

  useEffect(() => {
    saveJobDescription(jobDescription);
  }, [jobDescription]);

  useEffect(() => {
    listResumeVersions().then(setSavedVersions).catch(() => {});
  }, []);

  useEffect(() => {
    const sheetWidth = design.pageSize === 'Letter' ? 816 : 794;
    const updateScales = () => {
      if (desktopPreviewRef.current) {
        const w = desktopPreviewRef.current.clientWidth - 40;
        if (w > 100) setFitScale(Math.min(1, Math.max(0.35, w / sheetWidth)));
      }
      if (mobilePreviewRef.current) {
        const w = mobilePreviewRef.current.clientWidth - 20;
        if (w > 100) setMobileScale(Math.min(1, Math.max(0.32, w / sheetWidth)));
      }
    };
    updateScales();
    const ro = new ResizeObserver(updateScales);
    if (desktopPreviewRef.current) ro.observe(desktopPreviewRef.current);
    if (mobilePreviewRef.current) ro.observe(mobilePreviewRef.current);
    window.addEventListener('resize', updateScales);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScales);
    };
  }, [screen, activeTab, mobileTab, design.pageSize, isAdminRoute]);

  const atsReport = useMemo(() => {
    return ATS_ENGINE.scoreResume(resume, effectiveTemplate.meta, jobDescription);
  }, [resume, effectiveTemplate, jobDescription]);

  const animatedTopScore = useAnimatedNumber(atsReport.score, 420);

  const handleLoadSample = (kind = 'pro') => {
    const sample = kind === 'fresher' ? SAMPLE_FRESHER_RESUME : SAMPLE_EXPERIENCED_RESUME;
    setResume(JSON.parse(JSON.stringify(sample)));
    setScreen('workspace');
  };

  const handleSelectTemplate = (tpl) => {
    setDesign((prev) => ({
      ...prev,
      templateId: tpl.id,
      accentColor: tpl.defaultAccent,
      fontFamily: tpl.defaultFont,
    }));
  };

  const handleOpenPricing = (tierId = null) => {
    setHighlightTier(tierId);
    setPricingOpen(true);
  };

  const handleToggleSandboxTier = () => {
    setUnlockedTier((prev) => (prev === 'free' ? 'ultimate' : 'free'));
  };

  const handleSaveVersion = async (name) => {
    await saveResumeVersion({
      ...resume,
      id: `ver-${Date.now()}`,
      versionName: name,
    });
    const list = await listResumeVersions();
    setSavedVersions(list);
  };

  const handleDeleteVersion = async (id) => {
    await deleteResumeVersion(id);
    const list = await listResumeVersions();
    setSavedVersions(list);
  };

  const handleAddMissingSkill = (kw) => {
    setResume((prev) => {
      const hasSkillsSec = (prev.sections || []).some((s) => s.type === 'skills');
      if (!hasSkillsSec) {
        return {
          ...prev,
          sections: [
            ...(prev.sections || []),
            { id: 'sec-skills', type: 'skills', title: 'Skills', hidden: false, items: [kw] },
          ],
        };
      }
      return {
        ...prev,
        sections: prev.sections.map((s) =>
          s.type === 'skills'
            ? {
                ...s,
                hidden: false,
                items: Array.from(new Set([...(s.items || []), kw])),
              }
            : s
        ),
      };
    });
  };

  const handleSwitchToAtsTemplate = () => {
    const userLevel = TIER_LEVEL[unlockedTier] ?? 0;
    const target =
      userLevel >= 3
        ? effectiveTemplates.find((t) => t.id === 'ats-ultimate-silicon-valley')
        : effectiveTemplates.find((t) => t.tier === 'free') || effectiveTemplates[0];
    if (target) handleSelectTemplate(target);
  };

  const handleExportDOCX = async () => {
    const userLevel = TIER_LEVEL[unlockedTier] ?? 0;
    if (userLevel < 2) {
      handleOpenPricing('higher');
      return;
    }
    await exportDOCX(resume);
    setExportMenuOpen(false);
  };

  const handleTriggerNativeInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setInstallModalOpen(false);
  };

  const handleExitAdmin = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
  };

  const currentDesktopScale = zoomMode === 'fit' ? fitScale : zoomMode;
  const sheetHeight = design.pageSize === 'Letter' ? 1056 : 1123;
  const sheetWidth = design.pageSize === 'Letter' ? 816 : 794;

  const onTouchStartPinch = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      setPinchStartDist(Math.hypot(dx, dy));
      setPinchStartScale(mobileScale);
    }
  };
  const onTouchMovePinch = (e) => {
    if (e.touches.length === 2 && pinchStartDist) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      setMobileScale(Math.min(1.25, Math.max(0.3, pinchStartScale * (dist / pinchStartDist))));
    }
  };
  const onTouchEndPinch = () => setPinchStartDist(null);

  // ================= /admin SECRET ROUTE =================
  if (isAdminRoute) {
    return (
      <AdminPanel
        adminConfig={adminConfig}
        onUpdateAdminConfig={handleUpdateAdminConfig}
        onExitAdmin={handleExitAdmin}
        onTriggerInAppPush={(record) => setActivePushBanner(record)}
      />
    );
  }

  return (
    <>
      {/* ================= PRINT-ONLY VECTOR PDF TARGET ================= */}
      <div className="print-only-container">
        <ResumeRenderer
          resume={resume}
          template={effectiveTemplate}
          design={design}
          unlockedTier={unlockedTier}
          viewMode={viewMode}
          watermarkText={adminConfig.site.watermarkText}
        />
      </div>

      {/* ================= LIVE PUSH NOTIFICATION TOAST ================= */}
      {activePushBanner && (
        <div className="no-print fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 clay-dark-well text-white rounded-[26px] p-4 shadow-2xl animate-clay-emerge flex items-start gap-3">
          <div className="w-9 h-9 rounded-full clay-coral-btn flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/15 text-[#ff8559]">
                {activePushBanner.badge}
              </span>
              <p className="font-bold text-xs truncate">{activePushBanner.title}</p>
            </div>
            <p className="text-xs text-white/75 mt-1 leading-snug">{activePushBanner.body}</p>
          </div>
          <button
            type="button"
            onClick={() => setActivePushBanner(null)}
            className="text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================= APP CHROME ================= */}
      <div className="no-print">
        {screen === 'welcome' && (
          <WelcomeScreen
            onSelectFresher={() => setScreen('fresher')}
            onSelectImport={() => setScreen('import')}
            onSelectManual={() => {
              if (!initialSaved) setResume(JSON.parse(JSON.stringify(EMPTY_RESUME)));
              setScreen('workspace');
            }}
            onLoadSample={() => handleLoadSample('pro')}
            hasSavedResume={Boolean(initialSaved && (initialSaved.fullName || initialSaved.sections?.some((s) => s.items?.length)))}
            savedResumeName={initialSaved?.fullName || initialSaved?.versionName}
            onContinueSaved={() => setScreen('workspace')}
            onOpenPricing={() => handleOpenPricing()}
            onOpenTemplates={() => {
              setScreen('workspace');
              setActiveTab('templates');
              setMobileTab('templates');
            }}
            onOpenInstallShortcut={() => setInstallModalOpen(true)}
            unlockedTier={unlockedTier}
            onToggleSandboxTier={handleToggleSandboxTier}
            atsScore={atsReport.score}
            templateCount={effectiveTemplates.length}
            siteConfig={adminConfig.site}
          />
        )}

        {screen === 'fresher' && (
          <FresherWizard
            onBack={() => setScreen('welcome')}
            onComplete={(generatedResume) => {
              setResume(generatedResume);
              setDesign((d) => ({ ...d, templateId: 'student-starter', accentColor: '#059669' }));
              setScreen('workspace');
            }}
          />
        )}

        {screen === 'import' && (
          <ImportResumeFlow
            onBack={() => setScreen('welcome')}
            onApplyRedesigned={(cleanedResume, preferredTemplateId) => {
              setResume(cleanedResume);
              const tpl = effectiveTemplates.find((t) => t.id === preferredTemplateId) || effectiveTemplates[0];
              if (TIER_LEVEL[unlockedTier] >= TIER_LEVEL[tpl.tier]) {
                handleSelectTemplate(tpl);
              } else {
                handleSelectTemplate(effectiveTemplates.find((t) => t.tier === 'free') || effectiveTemplates[0]);
              }
              setScreen('workspace');
              setActiveTab('ats');
              setMobileTab('ats');
            }}
          />
        )}

        {screen === 'workspace' && (
          <div className="min-h-screen clay-canvas text-[#1a1e1d] flex flex-col animate-clay-emerge">
            {/* Top Tactile Header */}
            <header className="px-3 sm:px-5 pt-3 pb-2 sticky top-0 z-30 clay-canvas/95 backdrop-blur-md">
              <div className="max-w-[1600px] mx-auto clay-card rounded-full px-2.5 sm:px-5 h-14 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setScreen('welcome')}
                    className="clay-btn w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#1a1e1d] cursor-pointer shrink-0"
                    title="Back to Bento Hub"
                  >
                    <Home className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-2 min-w-0 overflow-hidden">
                    <div className="w-8 h-8 rounded-full clay-coral-btn flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0 truncate hidden min-[460px]:block">
                      <span className="font-display font-extrabold text-sm sm:text-base text-[#1a1e1d] truncate">
                        {adminConfig.site.appName.slice(0, 4)}
                        <span className="text-[#ff572f]">{adminConfig.site.appName.slice(4)}</span>
                      </span>
                      <span className="hidden md:inline-flex items-center gap-1 ml-2.5 clay-inset text-[11px] font-bold text-[#69736f] px-2.5 py-0.5 rounded-full">
                        <Cloud className="w-3 h-3 text-[#ff572f]" /> {syncBadge}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {/* Real-Time Animated ATS Score Pill + Ring (Always Visible on Mobile & Desktop) */}
                  <button
                    key={`ats-pill-${atsReport.score}`}
                    type="button"
                    onClick={() => {
                      setActiveTab('ats');
                      setMobileTab('ats');
                    }}
                    title={atsReport.issues?.[0] || 'Live ATS Compatibility Score'}
                    className="clay-btn ats-score-ripple inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-1.5 rounded-full text-[#1a1e1d] cursor-pointer shrink-0"
                  >
                    <svg className="w-5 h-5 -rotate-90 shrink-0" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="9" fill="none" stroke="#c8d0cc" strokeWidth="3" />
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke={animatedTopScore >= 80 ? '#059669' : animatedTopScore >= 55 ? '#ff572f' : '#dc2626'}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={56.55}
                        strokeDashoffset={56.55 - (animatedTopScore / 100) * 56.55}
                        className="transition-all duration-300"
                      />
                    </svg>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] sm:text-xs font-extrabold tabular-nums">
                        ATS {animatedTopScore}
                        <span className="hidden sm:inline text-[#69736f] font-bold">/100</span>
                      </span>
                      <span
                        className={`hidden md:inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold text-white ${
                          animatedTopScore >= 80
                            ? 'bg-emerald-600'
                            : animatedTopScore >= 55
                            ? 'bg-[#ff572f]'
                            : 'bg-rose-600'
                        }`}
                      >
                        {animatedTopScore >= 80 ? 'LIVE READY' : animatedTopScore >= 55 ? 'GROWING' : 'FILL MORE'}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenPricing()}
                    className="clay-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[#1a1e1d] text-xs font-bold cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5 text-[#ff572f]" />
                    <span className="hidden sm:inline">{unlockedTier.toUpperCase()}</span>
                  </button>

                  {/* Export Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setExportMenuOpen((o) => !o)}
                      className="clay-coral-btn inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>

                    {exportMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-30" onClick={() => setExportMenuOpen(false)} />
                        <div className="clay-card absolute right-0 mt-2.5 w-64 rounded-[26px] p-2 z-40 space-y-1.5 animate-clay-emerge">
                          <button
                            type="button"
                            onClick={() => {
                              setExportMenuOpen(false);
                              exportPrintablePDF(design.pageSize);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-white/60 flex items-center gap-2.5 text-xs cursor-pointer"
                          >
                            <FileText className="w-4 h-4 text-[#ff572f] shrink-0" />
                            <div>
                              <p className="font-bold text-[#1a1e1d]">Download PDF (ATS Vector)</p>
                              <p className="text-[10px] text-[#69736f]">True text-selectable {design.pageSize}</p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={handleExportDOCX}
                            className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-white/60 flex items-center justify-between gap-2 text-xs cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              <FileSpreadsheet className="w-4 h-4 text-[#ff572f] shrink-0" />
                              <div>
                                <p className="font-bold text-[#1a1e1d]">Download .DOCX</p>
                                <p className="text-[10px] text-[#69736f]">Editable Word document</p>
                              </div>
                            </div>
                            {TIER_LEVEL[unlockedTier] < 2 && (
                              <span className="clay-inset px-2 py-0.5 rounded-full text-[#ff572f] text-[9px] font-bold inline-flex items-center gap-0.5">
                                <Lock className="w-2.5 h-2.5" /> T2
                              </span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setExportMenuOpen(false);
                              exportPlainText(resume, effectiveTemplate.meta);
                            }}
                            className="w-full text-left px-3 py-2.5 rounded-2xl hover:bg-white/60 flex items-center gap-2.5 text-xs cursor-pointer"
                          >
                            <FileText className="w-4 h-4 text-[#69736f] shrink-0" />
                            <div>
                              <p className="font-bold text-[#1a1e1d]">Download Plain Text (.txt)</p>
                              <p className="text-[10px] text-[#69736f]">Linear ATS verification dump</p>
                            </div>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </header>

            {/* ================= DESKTOP SPLIT-SCREEN WORKSPACE ================= */}
            <div className="hidden lg:flex flex-1 max-w-[1600px] w-full mx-auto px-5 pb-5 gap-5">
              <div className="w-[45%] xl:w-[43%] flex flex-col h-[calc(100vh-5.75rem)]">
                <div className="clay-inset p-1.5 rounded-full grid grid-cols-4 gap-1.5 shrink-0 mb-4">
                  {[
                    { id: 'edit', label: 'Edit', icon: PenLine },
                    { id: 'templates', label: `Themes (${effectiveTemplates.length})`, icon: LayoutTemplate },
                    { id: 'design', label: 'Design', icon: Palette },
                    { id: 'ats', label: 'ATS Score', icon: ShieldCheck },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`py-2 px-2 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          active ? 'clay-coral-btn' : 'clay-btn text-[#4e5854] hover:text-[#1a1e1d] shadow-none bg-transparent border-transparent'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div key={activeTab} className="flex-1 overflow-y-auto custom-scrollbar pr-1.5 animate-clay-emerge">
                  {activeTab === 'edit' && (
                    <EditorPanel
                      resume={resume}
                      onChange={setResume}
                      onLoadSample={handleLoadSample}
                      savedVersions={savedVersions}
                      onSaveVersion={handleSaveVersion}
                      onLoadVersion={(v) => setResume(v)}
                      onDeleteVersion={handleDeleteVersion}
                      unlockedTier={unlockedTier}
                      onOpenPricing={handleOpenPricing}
                      design={design}
                      onChangeDesign={setDesign}
                    />
                  )}
                  {activeTab === 'templates' && (
                    <TemplateGallery
                      templates={effectiveTemplates}
                      resume={resume}
                      design={design}
                      activeTemplateId={effectiveTemplate.id}
                      unlockedTier={unlockedTier}
                      onSelectTemplate={handleSelectTemplate}
                      onOpenPricing={handleOpenPricing}
                    />
                  )}
                  {activeTab === 'design' && (
                    <DesignControls
                      design={design}
                      onChangeDesign={setDesign}
                      resume={resume}
                      onChangeResume={setResume}
                      unlockedTier={unlockedTier}
                      viewMode={viewMode}
                      onChangeViewMode={setViewMode}
                      onOpenPricing={handleOpenPricing}
                    />
                  )}
                  {activeTab === 'ats' && (
                    <AtsPanel
                      atsReport={atsReport}
                      jobDescription={jobDescription}
                      onChangeJobDescription={setJobDescription}
                      activeTemplate={effectiveTemplate}
                      onAddMissingSkill={handleAddMissingSkill}
                      onSwitchToAtsTemplate={handleSwitchToAtsTemplate}
                    />
                  )}
                </div>
              </div>

              {/* Right Panel: Recessed Clay Stage + Fluid Watery Resume Sheet */}
              <div className="w-[55%] xl:w-[57%] clay-inset-deep rounded-[34px] flex flex-col h-[calc(100vh-5.75rem)] overflow-hidden p-4">
                <div className="clay-card-sm rounded-full px-4 py-2 mb-3 flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-extrabold text-[#1a1e1d]">{effectiveTemplate.name}</span>
                    <span className="clay-inset px-2.5 py-0.5 rounded-full text-[#4e5854] font-bold text-[10px]">
                      {design.pageSize}
                    </span>
                    {viewMode === 'cover-letter' && (
                      <span className="clay-coral-btn px-2.5 py-0.5 rounded-full font-bold text-[10px]">
                        Cover Letter
                      </span>
                    )}
                  </div>

                  <div className="clay-inset flex items-center gap-1 p-1 rounded-full">
                    {[
                      { label: 'Fit', val: 'fit' },
                      { label: '50%', val: 0.5 },
                      { label: '75%', val: 0.75 },
                      { label: '100%', val: 1 },
                    ].map((z) => (
                      <button
                        key={String(z.val)}
                        type="button"
                        onClick={() => setZoomMode(z.val)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                          zoomMode === z.val ? 'clay-coral-btn' : 'text-[#4e5854] hover:text-[#1a1e1d]'
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  ref={desktopPreviewRef}
                  className="flex-1 overflow-auto custom-scrollbar p-3 flex justify-center items-start"
                >
                  <div
                    style={{
                      width: `${sheetWidth * currentDesktopScale}px`,
                      height: `${sheetHeight * currentDesktopScale}px`,
                    }}
                    className="shrink-0 transition-all duration-200 relative"
                  >
                    <div
                      key={typingWaveKey}
                      className="origin-top-left rounded-sm overflow-hidden shadow-2xl resume-typing-wave"
                      style={{
                        width: `${sheetWidth}px`,
                        transform: `scale(${currentDesktopScale})`,
                      }}
                    >
                      <ResumeRenderer
                        resume={resume}
                        template={effectiveTemplate}
                        design={design}
                        unlockedTier={unlockedTier}
                        viewMode={viewMode}
                        watermarkText={adminConfig.site.watermarkText}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ================= MOBILE VIEW ================= */}
            <div className="lg:hidden flex-1 flex flex-col px-3.5 pt-2">
              {mobileTab === 'edit' && (
                <div className="space-y-3 animate-clay-emerge">
                  <div className="clay-card-sm rounded-full px-4 py-2 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#4e5854]">
                      Style: <span className="text-[#1a1e1d]">{design.fontFamily}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileTab('design')}
                      className="clay-coral-btn px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer"
                    >
                      Customize
                    </button>
                  </div>
                  <EditorPanel
                    resume={resume}
                    onChange={setResume}
                    onLoadSample={handleLoadSample}
                    savedVersions={savedVersions}
                    onSaveVersion={handleSaveVersion}
                    onLoadVersion={(v) => setResume(v)}
                    onDeleteVersion={handleDeleteVersion}
                    unlockedTier={unlockedTier}
                    onOpenPricing={handleOpenPricing}
                    design={design}
                    onChangeDesign={setDesign}
                  />
                </div>
              )}

              {mobileTab === 'templates' && (
                <div className="animate-clay-emerge">
                  <TemplateGallery
                    templates={effectiveTemplates}
                    resume={resume}
                    design={design}
                    activeTemplateId={effectiveTemplate.id}
                    unlockedTier={unlockedTier}
                    onSelectTemplate={(tpl) => {
                      handleSelectTemplate(tpl);
                      setMobileTab('preview');
                    }}
                    onOpenPricing={handleOpenPricing}
                  />
                </div>
              )}

              {mobileTab === 'design' && (
                <div className="space-y-3 animate-clay-emerge">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-sm font-extrabold text-[#1a1e1d]">Design & Typography</h2>
                    <button
                      type="button"
                      onClick={() => setMobileTab('preview')}
                      className="clay-coral-btn px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer"
                    >
                      View Preview
                    </button>
                  </div>
                  <DesignControls
                    design={design}
                    onChangeDesign={setDesign}
                    resume={resume}
                    onChangeResume={setResume}
                    unlockedTier={unlockedTier}
                    viewMode={viewMode}
                    onChangeViewMode={setViewMode}
                    onOpenPricing={handleOpenPricing}
                  />
                </div>
              )}

              {mobileTab === 'preview' && (
                <div className="flex-1 flex flex-col clay-inset-deep rounded-[30px] p-2.5 min-h-[calc(100vh-10.5rem)] mb-24 overflow-hidden animate-clay-emerge">
                  <div className="clay-card-sm rounded-full px-3 py-1.5 mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMobileScale((s) => Math.max(0.3, +(s - 0.1).toFixed(2)))}
                        className="clay-btn w-7 h-7 rounded-full flex items-center justify-center text-[#1a1e1d]"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-extrabold text-[#1a1e1d] w-11 text-center tabular-nums">
                        {Math.round(mobileScale * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => setMobileScale((s) => Math.min(1.2, +(s + 0.1).toFixed(2)))}
                        className="clay-btn w-7 h-7 rounded-full flex items-center justify-center text-[#1a1e1d]"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (mobilePreviewRef.current) {
                            const w = mobilePreviewRef.current.clientWidth - 20;
                            setMobileScale(Math.min(1, Math.max(0.32, w / sheetWidth)));
                          }
                        }}
                        className="clay-inset px-2.5 py-1 rounded-full text-[11px] font-bold text-[#1a1e1d] inline-flex items-center gap-1"
                      >
                        <Maximize className="w-3 h-3" /> Fit
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileTab('design')}
                      className="clay-coral-btn px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Palette className="w-3 h-3" /> Style
                    </button>
                  </div>

                  <div
                    ref={mobilePreviewRef}
                    onTouchStart={onTouchStartPinch}
                    onTouchMove={onTouchMovePinch}
                    onTouchEnd={onTouchEndPinch}
                    className="flex-1 overflow-auto p-1 touch-pan-x touch-pan-y flex justify-center items-start"
                  >
                    <div
                      style={{
                        width: `${sheetWidth * mobileScale}px`,
                        height: `${sheetHeight * mobileScale}px`,
                      }}
                      className="shrink-0"
                    >
                      <div
                        key={typingWaveKey}
                        className="origin-top-left shadow-xl resume-typing-wave"
                        style={{
                          width: `${sheetWidth}px`,
                          transform: `scale(${mobileScale})`,
                        }}
                      >
                        <ResumeRenderer
                          resume={resume}
                          template={effectiveTemplate}
                          design={design}
                          unlockedTier={unlockedTier}
                          viewMode={viewMode}
                          watermarkText={adminConfig.site.watermarkText}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {mobileTab === 'ats' && (
                <div className="animate-clay-emerge">
                  <AtsPanel
                    atsReport={atsReport}
                    jobDescription={jobDescription}
                    onChangeJobDescription={setJobDescription}
                    activeTemplate={effectiveTemplate}
                    onAddMissingSkill={handleAddMissingSkill}
                    onSwitchToAtsTemplate={handleSwitchToAtsTemplate}
                  />
                </div>
              )}

              {/* Floating Tactile Clay Bottom Dock */}
              <div className="fixed bottom-3 inset-x-3 z-30">
                <nav className="clay-card rounded-full grid grid-cols-4 h-16 p-1.5 gap-1">
                  {[
                    { id: 'edit', label: 'Edit', icon: PenLine },
                    { id: 'templates', label: 'Themes', icon: LayoutTemplate },
                    { id: 'preview', label: 'Preview', icon: FileText },
                    { id: 'ats', label: 'ATS', icon: ShieldCheck, badge: animatedTopScore },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = mobileTab === tab.id || (tab.id === 'edit' && mobileTab === 'design');
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMobileTab(tab.id)}
                        className={`rounded-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold relative cursor-pointer transition ${
                          active ? 'clay-coral-btn' : 'text-[#4e5854]'
                        }`}
                      >
                        <div className="relative">
                          <Icon className="w-4 h-4" />
                          {typeof tab.badge === 'number' && (
                            <span
                              className={`absolute -top-1.5 -right-4 px-1.5 py-0 rounded-full text-[9px] font-black leading-tight tabular-nums ${
                                active ? 'bg-white text-[#ff572f]' : 'bg-[#ff572f] text-white'
                              }`}
                            >
                              {tab.badge}
                            </span>
                          )}
                        </div>
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        )}

        <PricingModal
          isOpen={pricingOpen}
          onClose={() => setPricingOpen(false)}
          unlockedTier={unlockedTier}
          onUnlockTier={(tier) => setUnlockedTier(tier)}
          highlightTier={highlightTier}
          paymentConfig={adminConfig.payment}
        />

        <InstallShortcutModal
          isOpen={installModalOpen}
          onClose={() => setInstallModalOpen(false)}
          canNativeInstall={Boolean(deferredPrompt)}
          onTriggerNativeInstall={handleTriggerNativeInstall}
          appName={adminConfig.site.appName}
        />
      </div>
    </>
  );
}

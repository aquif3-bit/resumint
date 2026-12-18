import React, { useState, useMemo, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Lock,
  LogOut,
  ArrowLeft,
  LayoutTemplate,
  CreditCard,
  Bell,
  Settings,
  Check,
  Search,
  Send,
  RotateCcw,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  QrCode,
  Upload,
  Trash2,
  Plus,
  Download,
  FileCode2,
} from 'lucide-react';
import {
  TEMPLATES,
  TIER_LABELS,
  TEMPLATE_FORMAT_EXAMPLE,
  normalizeUploadedTheme,
  FONT_OPTIONS,
} from '../data/templates';
import { dispatchPushNotification, resetAdminConfig } from '../utils/adminConfig';
import { buildUpiIntentUrl } from '../utils/paymentService';

export default function AdminPanel({
  adminConfig,
  onUpdateAdminConfig,
  onExitAdmin,
  onTriggerInAppPush,
}) {
  const [isAuthed, setIsAuthed] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('templates'); // 'templates' | 'payment' | 'push' | 'settings'
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('all');

  // Push Notification composer
  const [pushTitle, setPushTitle] = useState('New Premier Templates Live!');
  const [pushBody, setPushBody] = useState('Check out 22+ new eye-catching designs & real-time ATS scoring.');
  const [pushBadge, setPushBadge] = useState('New');
  const [pushStatus, setPushStatus] = useState('');

  // Settings local draft
  const [newUsername, setNewUsername] = useState(adminConfig.credentials.username);
  const [newPassword, setNewPassword] = useState(adminConfig.credentials.password);
  const [saveToast, setSaveToast] = useState('');
  const [autoUpiQrPreview, setAutoUpiQrPreview] = useState('');
  const qrFileInputRef = useRef(null);
  const themeFileInputRef = useRef(null);
  const [showThemeUploader, setShowThemeUploader] = useState(false);
  const [themeUploadError, setThemeUploadError] = useState('');
  const [newThemeDraft, setNewThemeDraft] = useState({
    name: '',
    tier: 'free',
    layout: 'single',
    headerStyle: 'gradient-hero',
    sectionStyle: 'underline-accent',
    skillStyle: 'tags',
    defaultAccent: '#ff572f',
    secondaryAccent: '#f59e0b',
    defaultFont: 'Plus Jakarta Sans',
    description: '',
    showQR: false,
  });

  useEffect(() => {
    let active = true;
    if (!adminConfig.payment.upiQrImage && adminConfig.payment.upiId) {
      const intent = buildUpiIntentUrl({
        upiId: adminConfig.payment.upiId,
        payeeName: adminConfig.payment.upiPayeeName || adminConfig.payment.merchantName,
        amountINR: 199,
      });
      QRCode.toDataURL(intent, { width: 220, margin: 1, color: { dark: '#1a1e1d', light: '#ffffff' } })
        .then((url) => {
          if (active) setAutoUpiQrPreview(url);
        })
        .catch(() => {
          if (active) setAutoUpiQrPreview('');
        });
    } else {
      setAutoUpiQrPreview('');
    }
    return () => {
      active = false;
    };
  }, [adminConfig.payment.upiQrImage, adminConfig.payment.upiId, adminConfig.payment.upiPayeeName, adminConfig.payment.merchantName]);

  const handleUpiQrUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/png', 0.9);
        updatePaymentField('upiQrImage', compressed);
        flashToast('UPI QR code uploaded & saved!');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const flashToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(''), 2500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (
      loginUser.trim() === adminConfig.credentials.username &&
      loginPass === adminConfig.credentials.password
    ) {
      setIsAuthed(true);
      setLoginError('');
    } else {
      setLoginError('Invalid admin username or password (default: admin / admin).');
    }
  };

  const allCatalogTemplates = useMemo(() => {
    const customList = Array.isArray(adminConfig.customTemplates) ? adminConfig.customTemplates : [];
    return [...customList, ...TEMPLATES];
  }, [adminConfig.customTemplates]);

  const mergedTemplates = useMemo(() => {
    return allCatalogTemplates.map((tpl) => {
      const ov = adminConfig.templateOverrides?.[tpl.id] || {};
      const effectiveTier = ov.tier || tpl.tier;
      return {
        ...tpl,
        effectiveName: ov.name || tpl.name,
        effectiveTier,
        effectiveHidden: Boolean(ov.hidden),
      };
    }).filter((t) => {
      const matchesSearch =
        !searchQuery.trim() ||
        t.effectiveName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTier =
        tierFilter === 'all' ||
        (tierFilter === 'paid' ? t.effectiveTier !== 'free' : t.effectiveTier === tierFilter);
      return matchesSearch && matchesTier;
    });
  }, [allCatalogTemplates, adminConfig.templateOverrides, searchQuery, tierFilter]);

  const setTemplateOverride = (tplId, patch) => {
    const prevOv = adminConfig.templateOverrides?.[tplId] || {};
    onUpdateAdminConfig({
      ...adminConfig,
      templateOverrides: {
        ...adminConfig.templateOverrides,
        [tplId]: { ...prevOv, ...patch },
      },
    });
    flashToast('Template pricing updated live');
  };

  const bulkMarkFreeOrPaid = (makeFree) => {
    const nextOverrides = { ...(adminConfig.templateOverrides || {}) };
    allCatalogTemplates.forEach((tpl) => {
      nextOverrides[tpl.id] = {
        ...(nextOverrides[tpl.id] || {}),
        tier: makeFree ? 'free' : tpl.tier === 'free' ? 'medium' : tpl.tier,
      };
    });
    onUpdateAdminConfig({ ...adminConfig, templateOverrides: nextOverrides });
    flashToast(makeFree ? 'All templates marked FREE' : 'Restored paid tiers');
  };

  const handleDownloadThemeFormat = () => {
    const blob = new Blob([JSON.stringify(TEMPLATE_FORMAT_EXAMPLE, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resumint-theme-format.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleUploadThemeJson = async (file) => {
    if (!file) return;
    setThemeUploadError('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const normalized = list.map(normalizeUploadedTheme);
      const existing = Array.isArray(adminConfig.customTemplates) ? adminConfig.customTemplates : [];
      const existingIds = new Set(normalized.map((n) => n.id));
      onUpdateAdminConfig({
        ...adminConfig,
        customTemplates: [...normalized, ...existing.filter((e) => !existingIds.has(e.id))],
      });
      flashToast(`Uploaded ${normalized.length} custom theme(s)!`);
    } catch (err) {
      setThemeUploadError(err?.message || 'Invalid JSON theme file.');
    }
  };

  const handleCreateCustomTheme = (e) => {
    e.preventDefault();
    setThemeUploadError('');
    try {
      const theme = normalizeUploadedTheme(newThemeDraft);
      const existing = Array.isArray(adminConfig.customTemplates) ? adminConfig.customTemplates : [];
      onUpdateAdminConfig({
        ...adminConfig,
        customTemplates: [theme, ...existing],
      });
      setNewThemeDraft((d) => ({ ...d, name: '', description: '' }));
      setShowThemeUploader(false);
      flashToast(`Published "${theme.name}"!`);
    } catch (err) {
      setThemeUploadError(err?.message || 'Could not create theme.');
    }
  };

  const handleDeleteCustomTheme = (tplId) => {
    const existing = Array.isArray(adminConfig.customTemplates) ? adminConfig.customTemplates : [];
    onUpdateAdminConfig({
      ...adminConfig,
      customTemplates: existing.filter((t) => t.id !== tplId),
    });
    flashToast('Custom theme deleted');
  };

  const updatePaymentField = (field, val) => {
    onUpdateAdminConfig({
      ...adminConfig,
      payment: { ...adminConfig.payment, [field]: val },
    });
  };

  const updateTierOverride = (tierId, field, val) => {
    onUpdateAdminConfig({
      ...adminConfig,
      payment: {
        ...adminConfig.payment,
        tierOverrides: {
          ...adminConfig.payment.tierOverrides,
          [tierId]: {
            ...adminConfig.payment.tierOverrides[tierId],
            [field]: val,
          },
        },
      },
    });
  };

  const updateSiteField = (field, val) => {
    onUpdateAdminConfig({
      ...adminConfig,
      site: { ...adminConfig.site, [field]: val },
    });
  };

  const handleSaveCredentials = (e) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword.trim()) return;
    onUpdateAdminConfig({
      ...adminConfig,
      credentials: { username: newUsername.trim(), password: newPassword },
    });
    flashToast('Admin credentials updated!');
  };

  const handleSendPush = async (e) => {
    e.preventDefault();
    const { record, browserDelivered } = await dispatchPushNotification({
      title: pushTitle,
      body: pushBody,
      badge: pushBadge,
    });
    onUpdateAdminConfig({
      ...adminConfig,
      notifications: [record, ...(adminConfig.notifications || [])].slice(0, 20),
    });
    onTriggerInAppPush?.(record);
    setPushStatus(
      browserDelivered
        ? 'Sent via Browser Push API + In-App Live Banner!'
        : 'Broadcasted to In-App Push Banner (enable browser notifications to also show OS popups).'
    );
    setTimeout(() => setPushStatus(''), 4000);
  };

  // ================= LOGIN GATE (/admin) =================
  if (!isAuthed) {
    return (
      <div className="min-h-screen clay-canvas text-[#1a1e1d] flex flex-col items-center justify-center p-4">
        <div className="clay-card rounded-[34px] max-w-md w-full p-7 sm:p-8 space-y-6 animate-clay-emerge">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onExitAdmin}
              className="clay-btn px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </button>
            <span className="clay-inset px-3 py-1 rounded-full text-[10px] font-bold text-[#ff572f]">
              /admin
            </span>
          </div>

          <div className="text-center space-y-2">
            <div className="clay-inset w-16 h-16 rounded-full mx-auto flex items-center justify-center">
              <div className="w-10 h-10 rounded-full clay-coral-btn flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#1a1e1d]">
              ResuMint Secret Admin
            </h1>
            <p className="text-xs text-[#69736f]">
              Sign in to manage Free/Paid templates, payment gateways, push alerts & site settings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                Admin Username
              </label>
              <input
                type="text"
                autoFocus
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="admin"
                className="clay-input w-full px-4 py-3 rounded-2xl text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                Admin Password
              </label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="admin"
                className="clay-input w-full px-4 py-3 rounded-2xl text-sm"
              />
            </div>

            {loginError && (
              <p className="text-xs font-bold text-rose-600 text-center">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full clay-coral-btn text-sm font-bold cursor-pointer"
            >
              Unlock Secret Menu
            </button>
          </form>

          <p className="text-center text-[11px] text-[#69736f]">
            Default credentials: <strong>admin</strong> / <strong>admin</strong> (editable in Settings)
          </p>
        </div>
      </div>
    );
  }

  // ================= SECRET ADMIN CONSOLE =================
  return (
    <div className="min-h-screen clay-canvas text-[#1a1e1d] flex flex-col py-4 px-3 sm:px-6">
      <header className="max-w-6xl w-full mx-auto clay-card rounded-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-3 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full clay-coral-btn flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-display text-sm sm:text-base font-extrabold">
              Admin Control Center
            </h1>
            <p className="text-[10px] font-semibold text-[#69736f]">
              Live edits apply instantly across ResuMint
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {saveToast && (
            <span className="clay-coral-btn px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1">
              <Check className="w-3 h-3" /> {saveToast}
            </span>
          )}
          <button
            type="button"
            onClick={onExitAdmin}
            className="clay-btn px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> View Live Site
          </button>
          <button
            type="button"
            onClick={() => setIsAuthed(false)}
            className="clay-dark-well px-3.5 py-2 rounded-full text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-[#ff8559]" /> Lock
          </button>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto mt-5 space-y-5 flex-1">
        {/* Secret Menu Navigation */}
        <div className="clay-inset p-1.5 rounded-full grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {[
            { id: 'templates', label: `Templates (${allCatalogTemplates.length})`, icon: LayoutTemplate },
            { id: 'payment', label: 'Payment Info', icon: CreditCard },
            { id: 'push', label: 'Push Notification', icon: Bell },
            { id: 'settings', label: 'Settings & Auth', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`py-2.5 px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  active ? 'clay-coral-btn' : 'text-[#4e5854] hover:text-[#1a1e1d]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. TEMPLATES FREE / PAID MANAGER */}
        {tab === 'templates' && (
          <div className="clay-card rounded-[32px] p-5 space-y-4 animate-clay-emerge">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold">
                  Mark / Unmark Free & Paid Templates
                </h2>
                <p className="text-xs text-[#69736f]">
                  Flip any design between Free and Paid tiers, rename it, or hide it from the gallery.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={themeFileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    handleUploadThemeJson(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => themeFileInputRef.current?.click()}
                  className="clay-coral-btn px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Upload Theme (.JSON)
                </button>
                <button
                  type="button"
                  onClick={() => setShowThemeUploader((v) => !v)}
                  className="clay-btn px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#ff572f]" /> New Theme Form
                </button>
                <button
                  type="button"
                  onClick={handleDownloadThemeFormat}
                  className="clay-btn px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#ff572f]" /> Format JSON
                </button>
                <button
                  type="button"
                  onClick={() => bulkMarkFreeOrPaid(true)}
                  className="clay-btn px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer"
                >
                  Mark All Free
                </button>
                <button
                  type="button"
                  onClick={() => bulkMarkFreeOrPaid(false)}
                  className="clay-btn px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer"
                >
                  Restore Paid Tiers
                </button>
              </div>
            </div>

            {themeUploadError && (
              <div className="clay-inset rounded-2xl p-3 text-xs font-bold text-rose-600">
                {themeUploadError}
              </div>
            )}

            {showThemeUploader && (
              <form onSubmit={handleCreateCustomTheme} className="clay-inset rounded-[26px] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#ff572f] flex items-center gap-1.5">
                    <FileCode2 className="w-4 h-4" /> Create & Publish New Theme
                  </h3>
                  <span className="text-[10px] font-semibold text-[#69736f]">
                    Saved directly into live gallery
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newThemeDraft.name}
                    onChange={(e) => setNewThemeDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="Theme Name (e.g., Sunset Mint Pro)"
                    className="clay-input px-3.5 py-2 rounded-xl text-xs font-bold"
                  />
                  <select
                    value={newThemeDraft.tier}
                    onChange={(e) => setNewThemeDraft((d) => ({ ...d, tier: e.target.value }))}
                    className="clay-input px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    <option value="free">Tier: Free</option>
                    <option value="medium">Tier: Medium</option>
                    <option value="higher">Tier: Higher Quality</option>
                    <option value="ultimate">Tier: ATS Ultimate</option>
                  </select>
                  <select
                    value={newThemeDraft.layout}
                    onChange={(e) => setNewThemeDraft((d) => ({ ...d, layout: e.target.value }))}
                    className="clay-input px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    <option value="single">Layout: Single Column (ATS)</option>
                    <option value="two-column-top-hero">Layout: Top Hero + 2-Col</option>
                    <option value="two-column-gradient-left">Layout: Gradient Left Sidebar</option>
                    <option value="two-column-dark-left">Layout: Dark Left Sidebar</option>
                    <option value="two-column-left">Layout: Soft Left Sidebar</option>
                    <option value="two-column-right">Layout: Right Sidebar</option>
                  </select>
                  <select
                    value={newThemeDraft.headerStyle}
                    onChange={(e) => setNewThemeDraft((d) => ({ ...d, headerStyle: e.target.value }))}
                    className="clay-input px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    <option value="gradient-hero">Header: Gradient Hero</option>
                    <option value="dark-luxe">Header: Dark Luxe</option>
                    <option value="monogram-crest">Header: Monogram Crest</option>
                    <option value="split-magazine">Header: Split Magazine</option>
                    <option value="ribbon-corner">Header: Corner Ribbon</option>
                    <option value="qr-header">Header: QR Code Showcase</option>
                    <option value="solid-banner">Header: Solid Banner</option>
                    <option value="centered-classic">Header: Centered Classic</option>
                  </select>
                  <select
                    value={newThemeDraft.sectionStyle}
                    onChange={(e) => setNewThemeDraft((d) => ({ ...d, sectionStyle: e.target.value }))}
                    className="clay-input px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    <option value="underline-accent">Sections: Accent Underline</option>
                    <option value="timeline">Sections: Visual Timeline</option>
                    <option value="carded">Sections: Soft Carded</option>
                    <option value="left-border">Sections: Left Border</option>
                    <option value="pill-label">Sections: Pill Labels</option>
                    <option value="double-rule">Sections: Double Rule</option>
                    <option value="full-rule">Sections: Classic Full Rule</option>
                  </select>
                  <select
                    value={newThemeDraft.defaultFont}
                    onChange={(e) => setNewThemeDraft((d) => ({ ...d, defaultFont: e.target.value }))}
                    className="clay-input px-3 py-2 rounded-xl text-xs font-bold"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        Font: {f.id}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={newThemeDraft.description}
                    onChange={(e) => setNewThemeDraft((d) => ({ ...d, description: e.target.value }))}
                    placeholder="Short description..."
                    className="clay-input flex-1 min-w-[200px] px-3.5 py-2 rounded-xl text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a1e1d]">
                    Accent
                    <input
                      type="color"
                      value={newThemeDraft.defaultAccent}
                      onChange={(e) => setNewThemeDraft((d) => ({ ...d, defaultAccent: e.target.value }))}
                      className="w-7 h-7 rounded-full cursor-pointer border border-white"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a1e1d] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newThemeDraft.showQR}
                      onChange={(e) => setNewThemeDraft((d) => ({ ...d, showQR: e.target.checked }))}
                      className="accent-[#ff572f]"
                    />
                    QR Badge
                  </label>
                  <button
                    type="submit"
                    className="clay-coral-btn px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
                  >
                    Publish Theme
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#69736f] absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 48 templates by name or ID..."
                  className="clay-input w-full pl-10 pr-4 py-2.5 rounded-full text-xs"
                />
              </div>
              <div className="clay-inset p-1 rounded-full flex flex-wrap gap-1">
                {['all', 'free', 'paid', 'medium', 'higher', 'ultimate'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setTierFilter(f)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase cursor-pointer ${
                      tierFilter === f ? 'clay-coral-btn' : 'text-[#4e5854]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
              {mergedTemplates.map((tpl) => {
                const isFree = tpl.effectiveTier === 'free';
                return (
                  <div
                    key={tpl.id}
                    className={`clay-inset rounded-2xl p-3.5 flex items-center justify-between gap-3 ${
                      tpl.effectiveHidden ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={tpl.effectiveName}
                        onChange={(e) => setTemplateOverride(tpl.id, { name: e.target.value })}
                        className="font-bold text-xs text-[#1a1e1d] bg-transparent border-b border-transparent focus:border-[#ff572f] focus:outline-none w-full"
                      />
                      <p className="text-[10px] text-[#69736f] truncate">
                        {tpl.id} • {TIER_LABELS[tpl.effectiveTier]}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setTemplateOverride(tpl.id, {
                            tier: isFree ? (tpl.tier === 'free' ? 'medium' : tpl.tier) : 'free',
                          })
                        }
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                          isFree ? 'clay-btn text-[#1a1e1d]' : 'clay-coral-btn'
                        }`}
                      >
                        {isFree ? 'Free' : 'Paid'}
                      </button>

                      <select
                        value={tpl.effectiveTier}
                        onChange={(e) => setTemplateOverride(tpl.id, { tier: e.target.value })}
                        className="clay-input px-2 py-1 rounded-full text-[10px] font-bold"
                      >
                        <option value="free">Free</option>
                        <option value="medium">Medium</option>
                        <option value="higher">Higher</option>
                        <option value="ultimate">Ultimate</option>
                      </select>

                      <button
                        type="button"
                        title={tpl.effectiveHidden ? 'Show template' : 'Hide template'}
                        onClick={() => setTemplateOverride(tpl.id, { hidden: !tpl.effectiveHidden })}
                        className="clay-btn w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                      >
                        {tpl.effectiveHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>

                      {tpl.isCustom && (
                        <button
                          type="button"
                          title="Delete custom theme"
                          onClick={() => handleDeleteCustomTheme(tpl.id)}
                          className="clay-btn w-8 h-8 rounded-full flex items-center justify-center text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. PAYMENT SETTINGS */}
        {tab === 'payment' && (
          <div className="clay-card rounded-[32px] p-5 sm:p-6 space-y-5 animate-clay-emerge">
            <div>
              <h2 className="font-display text-lg font-extrabold">
                Payment Gateway & Pricing Settings
              </h2>
              <p className="text-xs text-[#69736f]">
                Update Razorpay/Stripe credentials, UPI ID, and all 4 tier prices live.
              </p>
            </div>

            {/* Direct UPI Payment (QR Upload + UPI ID) */}
            <div className="clay-inset rounded-[26px] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1a1e1d] flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-[#ff572f]" /> Direct UPI Payment (QR Upload & UPI ID)
                  </h3>
                  <p className="text-[11px] text-[#69736f] mt-0.5">
                    Upload your GPay / PhonePe / Paytm / BHIM QR image or enter your UPI ID to auto-generate a live scannable QR.
                  </p>
                </div>
                <label className="clay-btn px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adminConfig.payment.enableUpiDirect !== false}
                    onChange={(e) => updatePaymentField('enableUpiDirect', e.target.checked)}
                    className="accent-[#ff572f]"
                  />
                  Enable UPI Direct
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-7 space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                      UPI ID (VPA)
                    </label>
                    <input
                      type="text"
                      value={adminConfig.payment.upiId}
                      onChange={(e) => updatePaymentField('upiId', e.target.value)}
                      placeholder="yourname@okaxis / yournumber@ybl"
                      className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                      UPI Payee / Account Name
                    </label>
                    <input
                      type="text"
                      value={adminConfig.payment.upiPayeeName || adminConfig.payment.merchantName}
                      onChange={(e) => updatePaymentField('upiPayeeName', e.target.value)}
                      placeholder="ResuMint Studio"
                      className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      ref={qrFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleUpiQrUpload(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => qrFileInputRef.current?.click()}
                      className="clay-coral-btn px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {adminConfig.payment.upiQrImage ? 'Replace QR Image' : 'Upload UPI QR Image'}
                    </button>
                    {adminConfig.payment.upiQrImage && (
                      <button
                        type="button"
                        onClick={() => {
                          updatePaymentField('upiQrImage', '');
                          flashToast('Reverted to auto-generated UPI QR');
                        }}
                        className="clay-btn px-3.5 py-2 rounded-full text-xs font-bold text-rose-600 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove Custom QR
                      </button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-5 flex flex-col items-center justify-center">
                  <div className="clay-card-sm rounded-[24px] p-3.5 flex flex-col items-center">
                    {adminConfig.payment.upiQrImage || autoUpiQrPreview ? (
                      <img
                        src={adminConfig.payment.upiQrImage || autoUpiQrPreview}
                        alt="UPI QR Preview"
                        className="max-h-52 w-auto object-contain rounded-xl border border-white shadow-sm"
                      />
                    ) : (
                      <div className="w-36 h-36 rounded-xl bg-white/60 flex items-center justify-center text-xs text-[#69736f]">
                        No QR
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-[#69736f] mt-2">
                      {adminConfig.payment.upiQrImage ? 'Active Uploaded UPI QR' : 'Auto-Generated from UPI ID'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Merchant Display Name
                </label>
                <input
                  type="text"
                  value={adminConfig.payment.merchantName}
                  onChange={(e) => updatePaymentField('merchantName', e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-sm"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Razorpay Key ID
                </label>
                <input
                  type="text"
                  value={adminConfig.payment.razorpayKeyId}
                  onChange={(e) => updatePaymentField('razorpayKeyId', e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Stripe Publishable Key
                </label>
                <input
                  type="text"
                  value={adminConfig.payment.stripePublishableKey}
                  onChange={(e) => updatePaymentField('stripePublishableKey', e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <label className="clay-inset px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminConfig.payment.enableRazorpay}
                  onChange={(e) => updatePaymentField('enableRazorpay', e.target.checked)}
                  className="accent-[#ff572f]"
                />
                Enable Razorpay (INR/UPI)
              </label>
              <label className="clay-inset px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminConfig.payment.enableStripe}
                  onChange={(e) => updatePaymentField('enableStripe', e.target.checked)}
                  className="accent-[#ff572f]"
                />
                Enable Stripe (USD)
              </label>
              <label className="clay-inset px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adminConfig.payment.mockModeDefault}
                  onChange={(e) => updatePaymentField('mockModeDefault', e.target.checked)}
                  className="accent-[#ff572f]"
                />
                Sandbox Mock Checkout Enabled
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {['free', 'medium', 'higher', 'ultimate'].map((tid) => {
                const t = adminConfig.payment.tierOverrides[tid];
                return (
                  <div key={tid} className="clay-inset rounded-2xl p-3.5 space-y-2">
                    <p className="text-[10px] font-bold uppercase text-[#ff572f]">{tid} tier</p>
                    <input
                      type="text"
                      value={t.name}
                      onChange={(e) => updateTierOverride(tid, 'name', e.target.value)}
                      className="clay-input w-full px-2.5 py-1.5 rounded-xl text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={t.badge}
                      onChange={(e) => updateTierOverride(tid, 'badge', e.target.value)}
                      className="clay-input w-full px-2.5 py-1.5 rounded-xl text-[11px]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] font-bold text-[#69736f]">INR (₹)</label>
                        <input
                          type="number"
                          value={t.priceINR}
                          onChange={(e) => updateTierOverride(tid, 'priceINR', Number(e.target.value) || 0)}
                          className="clay-input w-full px-2 py-1 rounded-lg text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-[#69736f]">USD ($)</label>
                        <input
                          type="number"
                          value={t.priceUSD}
                          onChange={(e) => updateTierOverride(tid, 'priceUSD', Number(e.target.value) || 0)}
                          className="clay-input w-full px-2 py-1 rounded-lg text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. PUSH NOTIFICATIONS */}
        {tab === 'push' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-clay-emerge">
            <form onSubmit={handleSendPush} className="clay-card rounded-[32px] p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#ff572f]" /> Send Push Notification
                </h2>
                <p className="text-xs text-[#69736f]">
                  Dispatches a native Browser Notification (when permitted) and a live floating push toast on the site.
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Badge Tag
                </label>
                <input
                  type="text"
                  value={pushBadge}
                  onChange={(e) => setPushBadge(e.target.value)}
                  className="clay-input w-full px-3.5 py-2 rounded-2xl text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Notification Title
                </label>
                <input
                  type="text"
                  value={pushTitle}
                  onChange={(e) => setPushTitle(e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Message Body
                </label>
                <textarea
                  rows={3}
                  value={pushBody}
                  onChange={(e) => setPushBody(e.target.value)}
                  className="clay-input w-full p-3.5 rounded-2xl text-xs"
                />
              </div>

              {pushStatus && (
                <div className="clay-inset rounded-2xl p-3 text-xs font-bold text-[#ff572f]">
                  {pushStatus}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-full clay-coral-btn text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" /> Send Push Notification
              </button>
            </form>

            <div className="clay-card rounded-[32px] p-5 sm:p-6 space-y-3">
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#69736f]">
                Recent Broadcasts ({(adminConfig.notifications || []).length})
              </h3>
              <div className="space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar">
                {(adminConfig.notifications || []).map((n) => (
                  <div key={n.id} className="clay-inset rounded-2xl p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-[#1a1e1d]">{n.title}</span>
                      <span className="clay-coral-btn px-2 py-0.5 rounded-full text-[9px] font-bold">
                        {n.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#69736f]">{n.body}</p>
                    <p className="text-[10px] text-[#8d9692]">
                      {new Date(n.sentAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. SITE & ADMIN CREDENTIALS SETTINGS */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 animate-clay-emerge">
            <div className="clay-card rounded-[32px] p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#ff572f]" /> Editable Site Branding
              </h2>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Website Name
                </label>
                <input
                  type="text"
                  value={adminConfig.site.appName}
                  onChange={(e) => updateSiteField('appName', e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Header Tagline
                </label>
                <input
                  type="text"
                  value={adminConfig.site.tagline}
                  onChange={(e) => updateSiteField('tagline', e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Home Hero Badge
                </label>
                <input
                  type="text"
                  value={adminConfig.site.heroBadge}
                  onChange={(e) => updateSiteField('heroBadge', e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                  Free Tier Footer Watermark Text
                </label>
                <input
                  type="text"
                  value={adminConfig.site.watermarkText}
                  onChange={(e) => updateSiteField('watermarkText', e.target.value)}
                  className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-xs"
                />
              </div>
            </div>

            <div className="clay-card rounded-[32px] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
              <form onSubmit={handleSaveCredentials} className="space-y-4">
                <h2 className="font-display text-lg font-extrabold flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[#ff572f]" /> Change Admin Login
                </h2>
                <p className="text-xs text-[#69736f]">
                  Update the default <code>admin</code> / <code>admin</code> credentials for <code>/admin</code>.
                </p>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                    New Username
                  </label>
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#69736f] mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full clay-coral-btn text-xs font-bold cursor-pointer"
                >
                  Save New Admin Credentials
                </button>
              </form>

              <div className="pt-4 border-t border-white/60 flex items-center justify-between gap-3">
                <span className="text-xs text-[#69736f]">Reset everything to factory defaults</span>
                <button
                  type="button"
                  onClick={() => {
                    const fresh = resetAdminConfig();
                    onUpdateAdminConfig(fresh);
                    setNewUsername(fresh.credentials.username);
                    setNewPassword(fresh.credentials.password);
                    flashToast('Reset all admin settings');
                  }}
                  className="clay-btn px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 text-rose-600 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

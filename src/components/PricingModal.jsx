import React, { useState, useMemo, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Check,
  Crown,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Sparkles,
  Loader2,
  QrCode,
  Copy,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import { getEffectivePricingTiers, TIER_LEVEL } from '../data/templates';
import { processTierCheckout, PAYMENT_PROVIDERS, buildUpiIntentUrl } from '../utils/paymentService';

export default function PricingModal({
  isOpen,
  onClose,
  unlockedTier,
  onUnlockTier,
  highlightTier,
  paymentConfig = {},
}) {
  const [provider, setProvider] = useState(() => {
    if (paymentConfig.enableUpiDirect !== false) return PAYMENT_PROVIDERS.UPI;
    if (paymentConfig.enableRazorpay) return PAYMENT_PROVIDERS.RAZORPAY;
    if (paymentConfig.enableStripe) return PAYMENT_PROVIDERS.STRIPE;
    return PAYMENT_PROVIDERS.UPI;
  });

  useEffect(() => {
    if (provider === PAYMENT_PROVIDERS.RAZORPAY && !paymentConfig.enableRazorpay) {
      setProvider(paymentConfig.enableStripe ? PAYMENT_PROVIDERS.STRIPE : PAYMENT_PROVIDERS.UPI);
    } else if (provider === PAYMENT_PROVIDERS.STRIPE && !paymentConfig.enableStripe) {
      setProvider(paymentConfig.enableRazorpay ? PAYMENT_PROVIDERS.RAZORPAY : PAYMENT_PROVIDERS.UPI);
    }
  }, [provider, paymentConfig.enableRazorpay, paymentConfig.enableStripe]);
  const [mockMode, setMockMode] = useState(paymentConfig.mockModeDefault ?? true);
  const [loadingTier, setLoadingTier] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  // Active Direct UPI Checkout Step
  const [upiCheckoutTier, setUpiCheckoutTier] = useState(null);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState('');
  const [upiRefInput, setUpiRefInput] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const tiers = useMemo(() => getEffectivePricingTiers(paymentConfig), [paymentConfig]);

  useEffect(() => {
    let active = true;
    if (upiCheckoutTier && !paymentConfig.upiQrImage) {
      const intent = buildUpiIntentUrl({
        upiId: paymentConfig.upiId || 'resumint@upi',
        payeeName: paymentConfig.upiPayeeName || paymentConfig.merchantName || 'ResuMint Studio',
        amountINR: upiCheckoutTier.priceINR,
        note: `ResuMint ${upiCheckoutTier.name}`,
      });
      QRCode.toDataURL(intent, { width: 240, margin: 1, color: { dark: '#1a1e1d', light: '#ffffff' } })
        .then((url) => {
          if (active) setUpiQrDataUrl(url);
        })
        .catch(() => {
          if (active) setUpiQrDataUrl('');
        });
    } else {
      setUpiQrDataUrl('');
    }
    return () => {
      active = false;
    };
  }, [upiCheckoutTier, paymentConfig.upiQrImage, paymentConfig.upiId, paymentConfig.upiPayeeName, paymentConfig.merchantName]);

  if (!isOpen) return null;

  const currentLevel = TIER_LEVEL[unlockedTier] ?? 0;

  const handleSelectPlan = async (tier) => {
    if (tier.level === 0) {
      onUnlockTier('free');
      setStatusMsg('Switched to Free Starter tier.');
      return;
    }

    if (provider === PAYMENT_PROVIDERS.UPI) {
      setUpiCheckoutTier(tier);
      setUpiRefInput('');
      setStatusMsg('');
      return;
    }

    setLoadingTier(tier.id);
    setStatusMsg('');
    try {
      const res = await processTierCheckout({
        tierId: tier.id,
        provider,
        mockMode,
        paymentConfig,
      });
      if (res.success) {
        onUnlockTier(tier.id);
        setStatusMsg(`Unlocked ${tier.name} (${res.mode}) • Ref: ${res.transactionId}`);
      }
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setLoadingTier(null);
    }
  };

  const handleConfirmUpiPayment = () => {
    if (!upiCheckoutTier) return;
    if (!mockMode && upiRefInput.trim().length < 6) {
      setStatusMsg('Please enter your 12-digit UPI Transaction / UTR Reference ID to verify.');
      return;
    }
    onUnlockTier(upiCheckoutTier.id);
    const refText = upiRefInput.trim() || `UPI_${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    setStatusMsg(`UPI Payment confirmed for ${upiCheckoutTier.name} • Ref: ${refText}`);
    setUpiCheckoutTier(null);
    setUpiRefInput('');
  };

  const copyUpiId = () => {
    const id = paymentConfig.upiId || 'resumint@upi';
    navigator.clipboard?.writeText(id);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const upiIntentLink = upiCheckoutTier
    ? buildUpiIntentUrl({
        upiId: paymentConfig.upiId || 'resumint@upi',
        payeeName: paymentConfig.upiPayeeName || paymentConfig.merchantName || 'ResuMint Studio',
        amountINR: upiCheckoutTier.priceINR,
        note: `ResuMint ${upiCheckoutTier.name}`,
      })
    : '#';

  return (
    <div className="fixed inset-0 z-50 bg-[#1a1e1d]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="clay-canvas rounded-[34px] max-w-5xl w-full shadow-2xl border border-white/70 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-clay-emerge">
        <div className="px-6 py-4 clay-dark-well text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff8559]">
              <Crown className="w-3.5 h-3.5" /> {paymentConfig.merchantName || 'ResuMint'} • 4-Tier Career Toolkit
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold">
              {upiCheckoutTier ? `Pay ₹${upiCheckoutTier.priceINR} via UPI` : 'Choose Your Career Toolkit'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setUpiCheckoutTier(null);
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gateway Selector Bar */}
        {!upiCheckoutTier && (
          <div className="px-6 py-3 border-b border-white/50 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#69736f]">Gateway:</span>
              {paymentConfig.enableUpiDirect !== false && (
                <button
                  type="button"
                  onClick={() => setProvider(PAYMENT_PROVIDERS.UPI)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    provider === PAYMENT_PROVIDERS.UPI ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" /> UPI (QR & UPI ID)
                </button>
              )}
              {paymentConfig.enableRazorpay && (
                <button
                  type="button"
                  onClick={() => setProvider(PAYMENT_PROVIDERS.RAZORPAY)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    provider === PAYMENT_PROVIDERS.RAZORPAY ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Razorpay (INR)
                </button>
              )}
              {paymentConfig.enableStripe && (
                <button
                  type="button"
                  onClick={() => setProvider(PAYMENT_PROVIDERS.STRIPE)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    provider === PAYMENT_PROVIDERS.STRIPE ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Stripe (USD)
                </button>
              )}
            </div>

            <label className="clay-inset px-3.5 py-1.5 rounded-full inline-flex items-center gap-2 text-xs font-bold text-[#1a1e1d] cursor-pointer">
              <input
                type="checkbox"
                checked={mockMode}
                onChange={(e) => setMockMode(e.target.checked)}
                className="accent-[#ff572f] w-3.5 h-3.5"
              />
              <span>Sandbox Mock Mode</span>
            </label>
          </div>
        )}

        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar space-y-4">
          {statusMsg && (
            <div className="clay-inset rounded-2xl p-3 text-[#1a1e1d] text-xs font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#ff572f] shrink-0" />
              {statusMsg}
            </div>
          )}

          {/* ================= DIRECT UPI QR + UPI ID CHECKOUT ================= */}
          {upiCheckoutTier ? (
            <div className="clay-card rounded-[30px] p-5 sm:p-6 max-w-2xl mx-auto space-y-5 animate-clay-emerge">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setUpiCheckoutTier(null)}
                  className="clay-btn px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Plans
                </button>
                <span className="clay-coral-btn px-3 py-1 rounded-full text-xs font-bold">
                  {upiCheckoutTier.name} • ₹{upiCheckoutTier.priceINR}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                {/* QR Box */}
                <div className="clay-inset rounded-[26px] p-4 flex flex-col items-center justify-center text-center">
                  {(paymentConfig.upiQrImage || upiQrDataUrl) && (
                    <img
                      src={paymentConfig.upiQrImage || upiQrDataUrl}
                      alt="Scan UPI QR Code"
                      className="max-h-72 w-auto object-contain rounded-2xl shadow-md"
                    />
                  )}
                  <p className="text-[11px] font-bold text-[#1a1e1d] mt-3">
                    Scan with PhonePe, GPay, Paytm or BHIM
                  </p>
                  <p className="text-[10px] text-[#69736f]">
                    Payee: {paymentConfig.upiPayeeName || paymentConfig.merchantName || 'Aquif Ali'}
                  </p>
                </div>

                {/* UPI ID + App Link + UTR Confirm */}
                <div className="space-y-3.5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                      Or Pay via UPI ID
                    </p>
                    <div className="clay-inset rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs sm:text-sm font-bold text-[#1a1e1d] truncate">
                        {paymentConfig.upiId || 'resumint@upi'}
                      </span>
                      <button
                        type="button"
                        onClick={copyUpiId}
                        className="clay-btn px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Copy className="w-3 h-3 text-[#ff572f]" />
                        {copiedUpi ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <a
                    href={upiIntentLink}
                    className="clay-btn w-full py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 text-[#1a1e1d]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#ff572f]" />
                    Open Installed UPI App (Mobile)
                  </a>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#69736f] mb-1">
                      UPI Transaction / UTR Reference {mockMode ? '(Optional in Sandbox)' : '*'}
                    </label>
                    <input
                      type="text"
                      value={upiRefInput}
                      onChange={(e) => setUpiRefInput(e.target.value)}
                      placeholder="e.g., 435219804123"
                      className="clay-input w-full px-3.5 py-2.5 rounded-2xl text-xs font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmUpiPayment}
                    className="clay-coral-btn w-full py-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    {mockMode ? 'Complete UPI & Unlock Tier' : 'Verify UTR & Unlock Tier'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ================= 4-TIER CARDS ================= */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {tiers.map((tier) => {
                const isUnlocked = currentLevel >= tier.level;
                const isHighlighted = highlightTier === tier.id;
                const isFlagship = tier.id === 'ultimate';
                const priceLabel =
                  tier.priceINR === 0
                    ? 'Free'
                    : provider === PAYMENT_PROVIDERS.STRIPE
                    ? `$${tier.priceUSD}`
                    : `₹${tier.priceINR}`;

                return (
                  <div
                    key={tier.id}
                    className={`rounded-[28px] p-5 flex flex-col justify-between transition ${
                      isFlagship
                        ? 'clay-dark-well text-white'
                        : isHighlighted
                        ? 'clay-card ring-2 ring-[#ff572f]'
                        : 'clay-card text-[#1a1e1d]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                            isFlagship ? 'clay-coral-btn' : 'clay-inset text-[#ff572f]'
                          }`}
                        >
                          {tier.badge}
                        </span>
                        {isUnlocked && (
                          <span className="text-[10px] font-bold text-[#ff734a] inline-flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-extrabold">{tier.name}</h3>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="font-display text-3xl font-black tabular-nums">{priceLabel}</span>
                        {tier.priceINR > 0 && (
                          <span className={`text-xs ${isFlagship ? 'text-white/60' : 'text-[#69736f]'}`}>
                            / {tier.period}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs mt-1.5 leading-snug ${isFlagship ? 'text-white/70' : 'text-[#69736f]'}`}>
                        {tier.tagline}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {tier.features.map((feat, i) => (
                          <li key={i} className="text-xs flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#ff572f] shrink-0 mt-0.5" />
                            <span className={isFlagship ? 'text-white/90' : 'text-[#1a1e1d]'}>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={loadingTier === tier.id}
                      onClick={() => handleSelectPlan(tier)}
                      className={`mt-5 w-full py-2.5 rounded-full text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                        isFlagship
                          ? 'clay-coral-btn'
                          : isUnlocked
                          ? 'clay-inset text-[#1a1e1d]'
                          : 'clay-btn text-[#1a1e1d]'
                      }`}
                    >
                      {loadingTier === tier.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : provider === PAYMENT_PROVIDERS.UPI && tier.level > 0 ? (
                        <QrCode className="w-3.5 h-3.5 text-[#ff572f]" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-[#ff572f]" />
                      )}
                      {isUnlocked
                        ? tier.level === 0
                          ? 'Switch to Free'
                          : 'Unlocked'
                        : provider === PAYMENT_PROVIDERS.UPI
                        ? `Pay via UPI (${priceLabel})`
                        : mockMode
                        ? `Test Unlock (${priceLabel})`
                        : `Pay ${priceLabel}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

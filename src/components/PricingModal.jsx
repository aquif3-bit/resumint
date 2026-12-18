import React, { useState, useMemo } from 'react';
import { X, Check, Crown, ShieldCheck, CreditCard, Smartphone, Sparkles, Loader2 } from 'lucide-react';
import { getEffectivePricingTiers, TIER_LEVEL } from '../data/templates';
import { processTierCheckout, PAYMENT_PROVIDERS } from '../utils/paymentService';

export default function PricingModal({
  isOpen,
  onClose,
  unlockedTier,
  onUnlockTier,
  highlightTier,
  paymentConfig = {},
}) {
  const [provider, setProvider] = useState(PAYMENT_PROVIDERS.RAZORPAY);
  const [mockMode, setMockMode] = useState(paymentConfig.mockModeDefault ?? true);
  const [loadingTier, setLoadingTier] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const tiers = useMemo(() => getEffectivePricingTiers(paymentConfig), [paymentConfig]);

  if (!isOpen) return null;

  const currentLevel = TIER_LEVEL[unlockedTier] ?? 0;

  const handleSelectPlan = async (tier) => {
    if (tier.level === 0) {
      onUnlockTier('free');
      setStatusMsg('Switched to Free Starter tier.');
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

  return (
    <div className="fixed inset-0 z-50 bg-[#1a1e1d]/45 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="clay-canvas rounded-[34px] max-w-5xl w-full shadow-2xl border border-white/70 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-clay-emerge">
        <div className="px-6 py-4 clay-dark-well text-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff8559]">
              <Crown className="w-3.5 h-3.5" /> {paymentConfig.merchantName || 'ResuMint'} • 4-Tier Career Toolkit
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold">
              Choose Your Career Toolkit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-white/50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#69736f]">Gateway:</span>
            {paymentConfig.enableRazorpay !== false && (
              <button
                type="button"
                onClick={() => setProvider(PAYMENT_PROVIDERS.RAZORPAY)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  provider === PAYMENT_PROVIDERS.RAZORPAY ? 'clay-coral-btn' : 'clay-btn text-[#1a1e1d]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Razorpay (INR / UPI)
              </button>
            )}
            {paymentConfig.enableStripe !== false && (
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

        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar space-y-4">
          {statusMsg && (
            <div className="clay-inset rounded-2xl p-3 text-[#1a1e1d] text-xs font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#ff572f] shrink-0" />
              {statusMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tiers.map((tier) => {
              const isUnlocked = currentLevel >= tier.level;
              const isHighlighted = highlightTier === tier.id;
              const isFlagship = tier.id === 'ultimate';
              const priceLabel =
                tier.priceINR === 0
                  ? 'Free'
                  : provider === PAYMENT_PROVIDERS.RAZORPAY
                  ? `₹${tier.priceINR}`
                  : `$${tier.priceUSD}`;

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
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#ff572f]" />
                    )}
                    {isUnlocked
                      ? tier.level === 0
                        ? 'Switch to Free'
                        : 'Unlocked'
                      : mockMode
                      ? `Test Unlock (${priceLabel})`
                      : `Pay ${priceLabel}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

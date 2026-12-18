// Clean Payment Abstraction Layer ready for Razorpay (India/UPI) and Stripe (Global)
// Includes Sandbox/Mock checkout mode for testing all 4 pricing tiers immediately.

import { PRICING_TIERS } from '../data/templates';

export const PAYMENT_PROVIDERS = {
  RAZORPAY: 'razorpay',
  STRIPE: 'stripe',
};

/**
 * Initiates a tier checkout flow via Razorpay or Stripe,
 * or executes an instant sandbox/mock upgrade when testing locally.
 */
export async function processTierCheckout({
  tierId,
  provider = PAYMENT_PROVIDERS.RAZORPAY,
  mockMode = true,
  customer = {},
}) {
  const tier = PRICING_TIERS.find((t) => t.id === tierId);
  if (!tier) throw new Error('Invalid tier selected');

  if (mockMode) {
    await new Promise((r) => setTimeout(r, 650));
    return {
      success: true,
      mode: 'sandbox-mock',
      provider,
      tierId: tier.id,
      transactionId: `rm_${provider}_mock_${Math.random().toString(36).slice(2, 10)}`,
      amount: provider === PAYMENT_PROVIDERS.RAZORPAY ? `₹${tier.priceINR}` : `$${tier.priceUSD}`,
    };
  }

  if (provider === PAYMENT_PROVIDERS.RAZORPAY) {
    // Production Razorpay integration hook:
    // 1. Call serverless endpoint `/api/payments/razorpay-order` to create order_id
    // 2. Open `new window.Razorpay({ key, amount: tier.priceINR * 100, currency: 'INR', order_id, prefill: customer, handler })`
    throw new Error('Configure VITE_RAZORPAY_KEY_ID & serverless order endpoint to process live INR/UPI payments.');
  }

  if (provider === PAYMENT_PROVIDERS.STRIPE) {
    // Production Stripe integration hook:
    // 1. Call serverless endpoint `/api/payments/stripe-session`
    // 2. Redirect via `stripe.redirectToCheckout({ sessionId })`
    throw new Error('Configure VITE_STRIPE_PUBLISHABLE_KEY & serverless session endpoint to process live Stripe payments.');
  }

  throw new Error('Unsupported payment provider.');
}

// Persisted Admin Configuration (Credentials, Free/Paid Template Overrides, Payment Info, Site Settings & Push Notifications)

const ADMIN_STORAGE_KEY = 'resumint_admin_config_v1';

export const DEFAULT_ADMIN_CONFIG = {
  credentials: {
    username: 'admin',
    password: 'admin',
  },
  site: {
    appName: 'ResuMint',
    tagline: 'Online Resume Builder • ATS Ready',
    heroBadge: 'Free Online Resume Building Website • Freshly Minted',
    watermarkText: 'Minted with ResuMint • resumint.app',
  },
  payment: {
    merchantName: 'Aquif Ali',
    upiId: 'aquifali@ybl',
    upiPayeeName: 'Aquif Ali',
    upiQrImage: '/upi-qr.jpg',
    razorpayKeyId: 'rzp_test_resumint_demo',
    stripePublishableKey: 'pk_test_resumint_demo',
    enableUpiDirect: true,
    enableRazorpay: false,
    enableStripe: false,
    mockModeDefault: true,
    tierOverrides: {
      free: { name: 'Free Starter', priceINR: 0, priceUSD: 0, badge: 'Free Forever' },
      medium: { name: 'Mint Pro', priceINR: 199, priceUSD: 5, badge: 'Popular' },
      higher: { name: 'Designer Suite', priceINR: 499, priceUSD: 12, badge: 'Creative + DOCX' },
      ultimate: { name: 'ATS Ultimate', priceINR: 899, priceUSD: 19, badge: 'Flagship All-In' },
    },
  },
  // Map of templateId -> { tier: 'free'|'medium'|'higher'|'ultimate', hidden?: boolean, name?: string }
  templateOverrides: {},
  // Array of custom uploaded/created theme objects in ResuMint format
  customTemplates: [],
  notifications: [
    {
      id: 'notif-welcome',
      title: 'Welcome to ResuMint Studio',
      body: 'Explore 48 templates and check your live ATS score before exporting PDF or DOCX.',
      sentAt: new Date().toISOString(),
      badge: 'Tip',
    },
  ],
};

export function loadAdminConfig() {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return DEFAULT_ADMIN_CONFIG;
    const parsed = JSON.parse(raw);
    const mergedPayment = {
      ...DEFAULT_ADMIN_CONFIG.payment,
      ...(parsed.payment || {}),
      tierOverrides: {
        ...DEFAULT_ADMIN_CONFIG.payment.tierOverrides,
        ...(parsed.payment?.tierOverrides || {}),
      },
    };
    // Migrate older cached demo payment configs to the active PhonePe QR + UPI-only configuration
    if (!parsed.payment?.upiQrImage && parsed.payment?.razorpayKeyId === 'rzp_test_resumint_demo') {
      mergedPayment.upiQrImage = '/upi-qr.jpg';
      mergedPayment.merchantName = 'Aquif Ali';
      mergedPayment.upiPayeeName = 'Aquif Ali';
      mergedPayment.enableUpiDirect = true;
      mergedPayment.enableRazorpay = false;
      mergedPayment.enableStripe = false;
    }
    return {
      ...DEFAULT_ADMIN_CONFIG,
      ...parsed,
      credentials: { ...DEFAULT_ADMIN_CONFIG.credentials, ...(parsed.credentials || {}) },
      site: { ...DEFAULT_ADMIN_CONFIG.site, ...(parsed.site || {}) },
      payment: mergedPayment,
      templateOverrides: { ...(parsed.templateOverrides || {}) },
      customTemplates: Array.isArray(parsed.customTemplates) ? parsed.customTemplates : [],
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : DEFAULT_ADMIN_CONFIG.notifications,
    };
  } catch {
    return DEFAULT_ADMIN_CONFIG;
  }
}

export function saveAdminConfig(config) {
  try {
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(config));
  } catch (err) {
    console.warn('Could not save admin config:', err);
  }
}

export function resetAdminConfig() {
  saveAdminConfig(DEFAULT_ADMIN_CONFIG);
  return DEFAULT_ADMIN_CONFIG;
}

/**
 * Triggers a browser Push Notification (Web Notifications API) + returns an in-app notification object
 */
export async function dispatchPushNotification({ title, body, badge = 'Announcement' }) {
  const record = {
    id: `notif-${Date.now()}`,
    title: title.trim() || 'ResuMint Update',
    body: body.trim() || 'New templates and ATS improvements are live!',
    badge: badge.trim() || 'Update',
    sentAt: new Date().toISOString(),
  };

  let browserDelivered = false;
  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      let perm = Notification.permission;
      if (perm === 'default') {
        perm = await Notification.requestPermission();
      }
      if (perm === 'granted') {
        new Notification(record.title, {
          body: record.body,
          icon: '/icon.svg',
          badge: '/icon.svg',
        });
        browserDelivered = true;
      }
    } catch {
      // Fallback gracefully to in-app notification banner
    }
  }

  return { record, browserDelivered };
}

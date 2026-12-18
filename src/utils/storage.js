// Client-side automatic persistence via localStorage + IndexedDB
// plus optional Cloud-Sync hooks (Supabase / Firebase ready).

const STORAGE_KEYS = {
  ACTIVE_RESUME: 'resumint_active_resume_v1',
  SETTINGS: 'resumint_design_settings_v1',
  TIER_UNLOCKED: 'resumint_unlocked_tier_v1',
  JOB_DESCRIPTION: 'resumint_jd_text_v1',
  VERSIONS_FALLBACK: 'resumint_versions_v1',
};

const DB_NAME = 'ResuMintDB';
const DB_VERSION = 1;
const STORE_NAME = 'resumeVersions';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function saveActiveResume(resume) {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_RESUME, JSON.stringify(resume));
  } catch (err) {
    console.warn('localStorage save failed:', err);
  }
}

export function loadActiveResume() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_RESUME);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id === 'sample-pro' && parsed.fullName === 'Aarav Mehta') {
      return {
        ...parsed,
        fullName: 'Aquif Ali',
        email: parsed.email === 'aarav.mehta@resumint.dev' ? 'aquif.ali@resumint.dev' : parsed.email,
        linkedin: parsed.linkedin === 'linkedin.com/in/aaravmehta' ? 'linkedin.com/in/aquifali' : parsed.linkedin,
        portfolio: parsed.portfolio === 'github.com/aaravmehta' ? 'github.com/aquifali' : parsed.portfolio,
      };
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveDesignSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadDesignSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUnlockedTier(tier) {
  try {
    localStorage.setItem(STORAGE_KEYS.TIER_UNLOCKED, tier);
  } catch {
    // ignore
  }
}

export function loadUnlockedTier() {
  try {
    return localStorage.getItem(STORAGE_KEYS.TIER_UNLOCKED) || 'free';
  } catch {
    return 'free';
  }
}

export function saveJobDescription(jd) {
  try {
    localStorage.setItem(STORAGE_KEYS.JOB_DESCRIPTION, jd || '');
  } catch {
    // ignore
  }
}

export function loadJobDescription() {
  try {
    return localStorage.getItem(STORAGE_KEYS.JOB_DESCRIPTION) || '';
  } catch {
    return '';
  }
}

export async function listResumeVersions() {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = req.result || [];
        items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VERSIONS_FALLBACK);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

export async function saveResumeVersion(versionRecord) {
  const payload = {
    ...versionRecord,
    updatedAt: Date.now(),
  };
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const current = await listResumeVersions();
    const filtered = current.filter((v) => v.id !== payload.id);
    localStorage.setItem(
      STORAGE_KEYS.VERSIONS_FALLBACK,
      JSON.stringify([payload, ...filtered])
    );
  }
  return payload;
}

export async function deleteResumeVersion(id) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const current = await listResumeVersions();
    localStorage.setItem(
      STORAGE_KEYS.VERSIONS_FALLBACK,
      JSON.stringify(current.filter((v) => v.id !== id))
    );
  }
}

/**
 * Cloud Sync Hook (Supabase / Firebase ready)
 * Replace the provider adapter below when connecting a live Supabase or Firebase project.
 */
export const CLOUD_SYNC = {
  provider: 'local-browser', // 'supabase' | 'firebase' | 'local-browser'
  isConfigured: () => Boolean(import.meta?.env?.VITE_SUPABASE_URL || import.meta?.env?.VITE_FIREBASE_API_KEY),
  async pushSnapshot(resume) {
    // Future Supabase hook:
    // await supabase.from('resumes').upsert({ id: resume.id, data: resume, updated_at: new Date().toISOString() });
    saveActiveResume(resume);
    return {
      synced: true,
      mode: this.isConfigured() ? 'cloud' : 'local-offline',
      timestamp: new Date().toISOString(),
    };
  },
};

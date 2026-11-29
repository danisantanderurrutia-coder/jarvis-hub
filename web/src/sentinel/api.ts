/**
 * Sentinel API client — all calls go through the Hub proxy (/api/sentinel/…).
 * When the backend is offline, every helper returns null so the UI can
 * gracefully fall back to client-only / offline mode.
 */

const BASE = '/api/sentinel';

async function post<T = any>(path: string, body: Record<string, unknown>): Promise<T | null> {
  try {
    const r = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

async function get<T = any>(path: string): Promise<T | null> {
  try {
    const r = await fetch(`${BASE}${path}`);
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

/* ── 1. Web Auditor ──────────────────────────── */
export const auditWeb = (url: string) => post<AuditResult>('/api/audit-web', { url });

export interface AuditResult {
  target: string;
  score: number;
  total_findings: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
  info_count: number;
  ssl_info: SslInfo;
  dns_info: DnsInfo;
  findings: Finding[];
}

export interface SslInfo {
  valid: boolean;
  status?: string;
  issuer?: string;
  days_remaining?: number;
  details?: string;
}

export interface DnsInfo {
  spf_found: boolean;
  dmarc_found: boolean;
  dmarc_policy?: string;
  warnings?: string[];
}

export interface Finding {
  id: string;
  name: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  category: string;
  target: string;
  details: string;
  educational_card?: { code_after?: string; explanation?: string };
}

/* ── 2. Footprint / OSINT ────────────────────── */
export interface OsintMatch {
  platform: string;
  url: string;
  details: string;
}

export const scanUsername = (username: string) =>
  post<{ username: string; detected_count: number; matches: OsintMatch[] }>(
    '/api/footprint/username',
    { username },
  );

export const checkPwned = (password: string) =>
  post<{ is_leaked: boolean; count: number; prefix: string }>(
    '/api/check-pwned',
    { password },
  );

export const generateGdprLetter = (data: {
  name: string;
  id_num: string;
  email: string;
  service: string;
  user?: string;
}) => post<{ letter: string }>('/api/gdpr-letter', data);

/* ── 3. Tracker ──────────────────────────────── */
export interface TrackedAccount {
  id: string;
  platform: string;
  username: string;
  notes?: string;
  status?: string;
}

export const getTracker = () => get<TrackedAccount[]>('/api/tracker');
export const addTracker = (platform: string, username: string, notes = '') =>
  post<TrackedAccount>('/api/tracker/add', { platform, username, notes });
export const updateTracker = (id: string, status: string) =>
  post<{ success: boolean }>('/api/tracker/update', { id, status });
export const removeTracker = (id: string) =>
  post<{ success: boolean }>('/api/tracker/remove', { id });

/* ── 4. Hygiene ──────────────────────────────── */
export interface HygieneItem {
  id: string;
  title: string;
  desc: string;
  category: string;
  done: boolean;
}

export interface HygieneState {
  score: number;
  done_count: number;
  total: number;
  items: HygieneItem[];
}

export const getHygiene = () => get<HygieneState>('/api/hygiene');
export const toggleHygiene = (id: string) =>
  post<{ success: boolean; items: HygieneItem[] }>('/api/hygiene/toggle', { id });

/* ── 5. Learning Hub ─────────────────────────── */
export const getLearningHub = () => get<any[]>('/api/learning-hub');

/* ── 6. Backend health probe ─────────────────── */
export const probeBackend = async (): Promise<boolean> => {
  try {
    const r = await fetch(`${BASE}/api/tracker`, { signal: AbortSignal.timeout(2000) });
    return r.ok;
  } catch {
    return false;
  }
};

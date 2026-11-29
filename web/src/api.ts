export async function getJson<T = any>(url: string): Promise<T | null> {
  try { const r = await fetch(url); return r.ok ? await r.json() : null } catch { return null }
}

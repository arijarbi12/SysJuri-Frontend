import { environment } from '../../environments/environment';

/**
 * Transforme photoUrl en URL affichable.
 * - si photoUrl = "/uploads/xxx.png" => "http://localhost:8080/uploads/xxx.png"
 * - si photoUrl = "http..." => laisse tel quel
 * - si vide => avatar par défaut
 */
export function resolvePhotoUrl(photoUrl?: string | null): string {
  const fallback = 'https://i.pravatar.cc/80';

  const raw = (photoUrl ?? '').trim();
  if (!raw) return fallback;

  // URL absolue
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;

  // Construit base backend (retire /api si présent)
  const api = (environment.apiUrl || '').replace(/\/+$/, '');
  const base = api.endsWith('/api') ? api.slice(0, -4) : api;

  // raw commence par /uploads/...
  if (raw.startsWith('/')) return `${base}${raw}`;

  return `${base}/${raw}`;
}

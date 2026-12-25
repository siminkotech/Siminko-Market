import { supabase } from './supabase'

// Écritures des visiteurs : elles passent par le serveur (worker/index.ts).
export async function api<T = { ok: boolean }>(chemin: string, corps: object | File, entetes: Record<string, string> = {}) {
  try {
    const jeton = (await supabase.auth.getSession()).data.session?.access_token
    const fichier = corps instanceof Blob
    const r = await fetch(`/api/${chemin}`, {
      method: 'POST', body: fichier ? corps : JSON.stringify(corps),
      headers: { 'Content-Type': fichier ? corps.type : 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}), ...entetes },
    })
    const data = r.ok ? await r.json() as T : null
    return { data, statut: r.status }
  } catch { return { data: null, statut: 0 } }
}

export const TROP = 'Trop d’essais depuis votre connexion ou ce numéro. Réessayez dans une heure.'

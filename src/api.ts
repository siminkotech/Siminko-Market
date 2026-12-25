import { supabase } from './supabase'

export type Reponse<T> = { data?: T; erreur?: string; statut: number }

export async function api<T = boolean>(route: string, corps: object | FormData): Promise<Reponse<T>> {
  try {
    const { data } = await supabase.auth.getSession()
    const headers: Record<string, string> = data.session ? { authorization: `Bearer ${data.session.access_token}` } : {}
    const fichier = corps instanceof FormData
    if (!fichier) headers['content-type'] = 'application/json'
    const r = await fetch(`/api/${route}`, { method: 'POST', headers, body: fichier ? corps : JSON.stringify(corps) })
    return { ...(await r.json() as { data?: T; erreur?: string }), statut: r.status }
  } catch {
    return { erreur: 'Réseau indisponible', statut: 0 }
  }
}

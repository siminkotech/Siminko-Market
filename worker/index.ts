// Seule entrée des visiteurs pour écrire : commandes, capture, demandes de prix, newsletter.
// Secrets (Cloudflare) : SUPABASE_URL, SUPABASE_SECRET_KEY, TURNSTILE_SECRET.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

type Env = { ASSETS: { fetch(r: Request): Promise<Response> }; SUPABASE_URL?: string; SUPABASE_SECRET_KEY?: string; TURNSTILE_SECRET?: string }
type Corps = Record<string, unknown>

const MAX_CAPTURE = 5 * 1024 * 1024
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const rep = (corps: object, status = 200) => Response.json(corps, { status, headers: { 'Cache-Control': 'no-store' } })
const refus = (erreur: string, status = 400) => rep({ erreur }, status)
const base = (env: Env) => createClient(env.SUPABASE_URL!, env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false, autoRefreshToken: false } })
const texte = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max + 1) : ''
const dans = (v: string, min: number, max: number) => v.length >= min && v.length <= max

// Identifiant anonyme du visiteur : l'adresse IP n'est jamais enregistrée en clair.
async function visiteur(req: Request, env: Env) {
  let ip = req.headers.get('CF-Connecting-IP') ?? 'inconnue'
  // IPv6 : un même abonné dispose de tout un bloc /64.
  if (ip.includes(':')) {
    const [debut, fin] = ip.split('::')
    const a = debut ? debut.split(':') : [], b = fin ? fin.split(':') : []
    const complet = fin === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b]
    ip = complet.slice(0, 4).map(g => parseInt(g || '0', 16).toString(16)).join(':')
  }
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.SUPABASE_SECRET_KEY}|${ip}`))
  return [...new Uint8Array(h).slice(0, 12)].map(o => o.toString(16).padStart(2, '0')).join('')
}

async function humain(req: Request, env: Env, jeton: unknown, action: string) {
  if (typeof jeton !== 'string' || !jeton || jeton.length > 2048) return false
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET!, response: jeton, remoteip: req.headers.get('CF-Connecting-IP') ?? '' }),
  })
  const d = await r.json() as { success?: boolean; action?: string }
  return d.success === true && d.action === action
}

function erreurBase(message: string) {
  if (message === 'limite') return refus('limite', 429)
  if (message === 'Article indisponible' || message === 'Pays non ouvert') return refus('indisponible', 409)
  console.error('Base :', message)
  return refus('refusé', 400)
}

async function commande(req: Request, env: Env, db: SupabaseClient, c: Corps) {
  if (!await humain(req, env, c.humain, 'commande')) return refus('robot', 403)
  const jeton = req.headers.get('Authorization')?.replace('Bearer ', '')
  const client = jeton ? (await db.auth.getUser(jeton)).data.user?.id ?? null : null
  if (!Array.isArray(c.articles) || c.articles.length > 20) return refus('invalide')
  const { data, error } = await db.rpc('commander_serveur', {
    p_visiteur: await visiteur(req, env), p_client: client, p_articles: c.articles,
    p_nom: texte(c.nom, 80), p_telephone: texte(c.tel, 20), p_adresse: texte(c.adresse, 300), p_pays: texte(c.pays, 2),
  })
  return error ? erreurBase(error.message) : rep(data as object)
}

async function demande(req: Request, env: Env, db: SupabaseClient, c: Corps) {
  if (!await humain(req, env, c.humain, 'demande')) return refus('robot', 403)
  const nom = texte(c.nom, 80), tel = texte(c.telephone, 20), pays = texte(c.pays, 40), lien = texte(c.lien, 500), description = texte(c.description, 1000)
  const quantite = Number(c.quantite)
  if (!dans(nom, 2, 80) || !dans(tel, 8, 20) || tel.replace(/\D/g, '').length < 8 || !dans(pays, 1, 40) || !dans(description, 3, 1000)
    || (lien && (!lien.startsWith('https://') || lien.length > 500)) || !Number.isInteger(quantite) || quantite < 1 || quantite > 100000) return refus('invalide')
  const { error } = await db.rpc('demander_serveur', { p_visiteur: await visiteur(req, env), p_nom: nom, p_telephone: tel, p_pays: pays, p_lien: lien, p_description: description, p_quantite: quantite })
  return error ? erreurBase(error.message) : rep({ ok: true })
}

async function newsletter(req: Request, env: Env, db: SupabaseClient, c: Corps) {
  if (!await humain(req, env, c.humain, 'newsletter')) return refus('robot', 403)
  const email = texte(c.email, 120)
  if (!/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(email) || email.length > 120) return refus('invalide')
  const { error } = await db.rpc('abonner_serveur', { p_visiteur: await visiteur(req, env), p_email: email })
  return error ? erreurBase(error.message) : rep({ ok: true })
}

// Dépôt signalé ou commande remplacée : le jeton secret de la commande suffit.
async function surCommande(db: SupabaseClient, fonction: 'signaler_depot' | 'annuler_attente', c: Corps) {
  if (!Number.isSafeInteger(c.id) || !UUID.test(String(c.jeton))) return refus('invalide')
  const { data, error } = await db.rpc(fonction, { p_id: c.id, p_jeton: c.jeton })
  return error ? erreurBase(error.message) : rep({ ok: data !== false })
}

// Le type est lu dans le fichier lui-même, pas dans ce qu'annonce le navigateur.
function typeImage(o: Uint8Array) {
  if (o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff) return ['image/jpeg', 'jpg']
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => o[i] === v)) return ['image/png', 'png']
  const s = (d: number) => String.fromCharCode(...o.slice(d, d + 4))
  if (s(0) === 'RIFF' && s(8) === 'WEBP') return ['image/webp', 'webp']
  return null
}

async function lireLimite(req: Request, max: number) {
  if (Number(req.headers.get('Content-Length') ?? 0) > max || !req.body) return null
  const morceaux: Uint8Array<ArrayBuffer>[] = []
  let taille = 0
  const lecteur = req.body.getReader()
  for (;;) {
    const { done, value } = await lecteur.read()
    if (done) break
    taille += value.length
    if (taille > max) { await lecteur.cancel(); return null }
    morceaux.push(new Uint8Array(value))
  }
  return new Uint8Array(await new Blob(morceaux).arrayBuffer())
}

// Une seule capture, et seulement pour une commande existante.
async function preuve(req: Request, db: SupabaseClient) {
  const id = Number(req.headers.get('X-Commande')), jeton = req.headers.get('X-Jeton') ?? ''
  if (!Number.isSafeInteger(id) || id < 1 || !UUID.test(jeton)) return refus('invalide')
  const lire = () => db.from('commandes').select('preuve').eq('id', id).eq('jeton', jeton).maybeSingle()
  const avant = await lire()
  if (avant.error) return erreurBase(avant.error.message)
  if (!avant.data) return refus('introuvable', 404)
  if (avant.data.preuve) return rep({ ok: true })
  const octets = await lireLimite(req, MAX_CAPTURE)
  if (!octets) return refus('trop gros', 413)
  const type = typeImage(octets)
  if (!type) return refus('type', 415)
  const chemin = `${crypto.randomUUID()}.${type[1]}`
  const envoi = await db.storage.from('preuves').upload(chemin, octets, { contentType: type[0] })
  if (envoi.error) return erreurBase(envoi.error.message)
  const { error } = await db.rpc('joindre_preuve', { p_id: id, p_jeton: jeton, p_preuve: chemin })
  // Échec, ou deux envois en même temps : le fichier inutile est retiré.
  const apres = await lire()
  if (apres.data && apres.data.preuve !== chemin) await db.storage.from('preuves').remove([chemin])
  return error ? erreurBase(error.message) : rep({ ok: true })
}

async function api(req: Request, env: Env, chemin: string) {
  if (req.method !== 'POST') return refus('méthode', 405)
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY || !env.TURNSTILE_SECRET) return refus('configuration', 503)
  const db = base(env)
  if (chemin === '/api/preuve') return preuve(req, db)
  if (!req.headers.get('Content-Type')?.startsWith('application/json')) return refus('invalide', 415)
  const octets = await lireLimite(req, 20_000)
  let c: Corps
  try {
    c = JSON.parse(new TextDecoder().decode(octets!)) as Corps
    if (!c || typeof c !== 'object') return refus('invalide')
  } catch { return refus('invalide') }
  if (chemin === '/api/commande') return commande(req, env, db, c)
  if (chemin === '/api/demande') return demande(req, env, db, c)
  if (chemin === '/api/newsletter') return newsletter(req, env, db, c)
  if (chemin === '/api/depot') return surCommande(db, 'signaler_depot', c)
  if (chemin === '/api/annuler') return surCommande(db, 'annuler_attente', c)
  return refus('inconnu', 404)
}

export default {
  async fetch(req: Request, env: Env) {
    const { pathname } = new URL(req.url)
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(req)
    try { return await api(req, env, pathname) }
    catch (e) { console.error(e); return refus('erreur', 500) }
  },
  // Une fois par jour : efface les captures orphelines et les anciens compteurs.
  async scheduled(_: unknown, env: Env) {
    if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) return
    const db = base(env)
    const { data, error } = await db.rpc('menage')
    if (error) throw new Error(error.message)
    const noms = (data ?? []) as string[]
    if (noms.length) {
      const r = await db.storage.from('preuves').remove(noms)
      if (r.error) throw new Error(r.error.message)
    }
  },
}

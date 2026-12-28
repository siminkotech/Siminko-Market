// Seule entrée des visiteurs pour les commandes, captures, demandes de prix et la newsletter.
// Secrets Cloudflare : SUPABASE_URL, SUPABASE_SERVICE_KEY, TURNSTILE_SECRET.
type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_KEY: string; TURNSTILE_SECRET: string; ASSETS: { fetch(r: Request): Promise<Response> } }
type Corps = Record<string, unknown>

class Refus extends Error {
  statut: number
  constructor(statut: number, message: string) { super(message); this.statut = statut }
}
const MAX = 5 * 1024 * 1024
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } })
const texte = (v: unknown) => typeof v === 'string' ? v.trim() : ''

const entetes = (env: Env): Record<string, string> => ({
  apikey: env.SUPABASE_SERVICE_KEY,
  // Les anciennes clés « service_role » (JWT) vont aussi dans Authorization ; les nouvelles « sb_secret_ » non.
  ...(env.SUPABASE_SERVICE_KEY.startsWith('eyJ') ? { authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}` } : {}),
})

async function base(env: Env, chemin: string, corps: unknown, plus: Record<string, string> = {}) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/${chemin}`, {
    method: 'POST', headers: { ...entetes(env), 'content-type': 'application/json', ...plus }, body: JSON.stringify(corps),
  })
  const t = await r.text()
  const data = t ? JSON.parse(t) : null
  if (r.ok) return data
  if (data?.message === 'Trop de commandes') throw new Refus(429, 'Trop d’essais')
  if (data?.code === '23505') return null // déjà inscrit
  console.error(chemin, r.status, t)
  throw new Refus(400, 'Demande refusée')
}
const rpc = (env: Env, nom: string, args: Corps) => base(env, `rpc/${nom}`, args)

async function limiter(env: Env, cle: string, max: number, secondes: number) {
  // La clé est hachée : ni adresse IP ni téléphone en clair dans la table des limites.
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(cle))
  const hex = [...new Uint8Array(h)].map(o => o.toString(16).padStart(2, '0')).join('')
  if (!await rpc(env, 'api_limiter', { p_cle: hex, p_max: max, p_secondes: secondes })) throw new Refus(429, 'Trop d’essais')
}

async function humain(env: Env, jeton: unknown, ip: string) {
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: texte(jeton), remoteip: ip }),
  })
  if (!(await r.json() as { success?: boolean }).success) throw new Refus(403, 'Vérification anti-robot refusée')
}

// Compte connecté (facultatif) : la commande y est rattachée.
async function compte(env: Env, requete: Request): Promise<string | null> {
  const autorisation = requete.headers.get('authorization')
  if (!autorisation) return null
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_SERVICE_KEY, authorization: autorisation } })
  return r.ok ? (await r.json() as { id: string }).id : null
}

// Type réel du fichier, lu dans ses premiers octets (le nom et le type annoncés ne comptent pas).
export function typeImage(o: Uint8Array): [string, string] | null {
  const est = (debut: number, ...v: number[]) => v.every((x, i) => o[debut + i] === x)
  if (est(0, 0xff, 0xd8, 0xff)) return ['jpg', 'image/jpeg']
  if (est(0, 0x89, 0x50, 0x4e, 0x47)) return ['png', 'image/png']
  if (est(0, 0x52, 0x49, 0x46, 0x46) && est(8, 0x57, 0x45, 0x42, 0x50)) return ['webp', 'image/webp']
  return null
}

const commande = (c: Corps) => {
  const id = Number(c.id), jeton = texte(c.jeton)
  if (!Number.isSafeInteger(id) || id < 1 || !/^[0-9a-f-]{36}$/i.test(jeton)) throw new Refus(400, 'Commande introuvable')
  return { p_id: id, p_jeton: jeton }
}

async function preuve(env: Env, requete: Request, ip: string) {
  if (Number(requete.headers.get('content-length') ?? MAX * 2) > MAX + 10_000) throw new Refus(413, 'Fichier trop grand')
  await limiter(env, `preuve:${ip}`, 20, 3600)
  const f = await requete.formData()
  const c = commande({ id: f.get('id'), jeton: f.get('jeton') })
  const fichier = f.get('capture') as unknown as Blob | string | null
  if (!fichier || typeof fichier === 'string' || !fichier.size || fichier.size > MAX) throw new Refus(400, 'Fichier refusé')
  const octets = new Uint8Array(await fichier.arrayBuffer())
  const type = typeImage(octets)
  if (!type) throw new Refus(400, 'Fichier refusé')
  const etat = await rpc(env, 'api_etat_preuve', c) // 'absente', 'a_joindre' ou 'jointe'
  if (etat === 'absente') throw new Refus(404, 'Commande introuvable')
  if (etat === 'jointe') return true
  // Un seul nom possible par commande : un nouvel essai remplace le fichier au lieu d'en ajouter un.
  const chemin = `commande-${c.p_id}-${c.p_jeton}.${type[0]}`
  const envoi = await fetch(`${env.SUPABASE_URL}/storage/v1/object/preuves/${chemin}`, {
    method: 'POST', headers: { ...entetes(env), 'content-type': type[1], 'x-upsert': 'true' }, body: octets,
  })
  if (!envoi.ok) throw new Refus(502, 'Envoi impossible')
  return rpc(env, 'joindre_preuve', { ...c, p_preuve: chemin })
}

async function traiter(env: Env, requete: Request, route: string): Promise<unknown> {
  const ip = requete.headers.get('cf-connecting-ip') ?? 'inconnue'
  if (route === 'preuve') return preuve(env, requete, ip)
  let c: Corps
  let photo: Blob | null = null
  if (route === 'demande' && requete.headers.get('content-type')?.startsWith('multipart/')) {
    if (Number(requete.headers.get('content-length') ?? MAX * 2) > MAX + 20_000) throw new Refus(413, 'Fichier trop grand')
    await limiter(env, `photo:${ip}`, 20, 3600)
    const f = await requete.formData()
    c = Object.fromEntries(f) as Corps
    const p = f.get('photo') as unknown as Blob | string | null
    if (p && typeof p !== 'string' && p.size) photo = p
  } else {
    const brut = await requete.text()
    if (brut.length > 20_000) throw new Refus(413, 'Demande trop grande')
    try { c = JSON.parse(brut) as Corps } catch { throw new Refus(400, 'Demande refusée') }
  }
  if (!c || typeof c !== 'object') throw new Refus(400, 'Demande refusée')

  // Dépôt et annulation : le jeton secret de la commande suffit.
  if (route === 'depot' || route === 'annuler') {
    await limiter(env, `${route}:${ip}`, 30, 3600)
    return rpc(env, route === 'depot' ? 'signaler_depot' : 'annuler_attente', commande(c))
  }
  if (!['commande', 'demande', 'newsletter'].includes(route)) throw new Refus(404, 'Introuvable')
  await humain(env, c.turnstile, ip)
  // Limites larges par adresse : en Afrique de l'Ouest, beaucoup d'abonnés mobiles partagent la même.
  await limiter(env, `${route}:${ip}`, route === 'commande' ? 20 : 10, 3600)

  if (route === 'newsletter') {
    await base(env, 'abonnes', { email: texte(c.email).toLowerCase() }, { prefer: 'return=minimal' })
    return true
  }
  const telephone = texte(route === 'commande' ? c.tel : c.telephone)
  const chiffres = telephone.replace(/\D/g, '')
  if (chiffres.length < 8) throw new Refus(400, 'Téléphone invalide')
  await limiter(env, `${route}-tel:${chiffres.slice(-8)}`, 5, route === 'commande' ? 3600 : 86400)
  if (route === 'commande') {
    return rpc(env, 'api_commande', {
      p_client: await compte(env, requete), p_articles: c.articles, p_nom: texte(c.nom),
      p_telephone: telephone, p_adresse: texte(c.adresse), p_pays: texte(c.pays),
    })
  }
  let chemin = ''
  if (photo) {
    if (photo.size > MAX) throw new Refus(400, 'Fichier refusé')
    const octets = new Uint8Array(await photo.arrayBuffer())
    const type = typeImage(octets)
    if (!type) throw new Refus(400, 'Fichier refusé')
    chemin = `${crypto.randomUUID()}.${type[0]}`
    const envoi = await fetch(`${env.SUPABASE_URL}/storage/v1/object/demandes/${chemin}`, {
      method: 'POST', headers: { ...entetes(env), 'content-type': type[1] }, body: octets,
    })
    if (!envoi.ok) throw new Refus(502, 'Envoi impossible')
  }
  // Champs choisis un par un : le visiteur ne fixe ni le statut ni la réponse.
  await base(env, 'demandes', {
    nom: texte(c.nom), telephone, pays: texte(c.pays), lien: texte(c.lien), description: texte(c.description), quantite: Number(c.quantite), ...(chemin && { photo: chemin }),
  }, { prefer: 'return=minimal' })
  return true
}

export default {
  async fetch(requete: Request, env: Env): Promise<Response> {
    const url = new URL(requete.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(requete)
    try {
      if (requete.method !== 'POST') throw new Refus(405, 'Méthode refusée')
      const origine = requete.headers.get('origin')
      if (origine && origine !== url.origin) throw new Refus(403, 'Origine refusée')
      if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY || !env.TURNSTILE_SECRET) throw new Refus(503, 'Service non configuré')
      return json({ data: await traiter(env, requete, url.pathname.slice(5)) })
    } catch (e) {
      if (e instanceof Refus) return json({ erreur: e.message }, e.statut)
      console.error(e)
      return json({ erreur: 'Service indisponible' }, 500)
    }
  },
  // Chaque nuit : supprime les captures rattachées à aucune commande, et les vieilles traces de limites.
  async scheduled(_: unknown, env: Env) {
    const noms = await rpc(env, 'api_orphelins', {}) as string[]
    if (!noms.length) return
    const r = await fetch(`${env.SUPABASE_URL}/storage/v1/object/preuves`, {
      method: 'DELETE', headers: { ...entetes(env), 'content-type': 'application/json' }, body: JSON.stringify({ prefixes: noms }),
    })
    if (!r.ok) console.error('Nettoyage impossible', r.status)
  },
}

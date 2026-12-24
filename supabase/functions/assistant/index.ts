// Réponse automatique (sans IA, aucun service payant) quand le vendeur n'est pas disponible.
// Secrets : CALLMEBOT_PHONE, CALLMEBOT_APIKEY, SITE_URL (facultatif).
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const fin = (etat: string, status = 200) => new Response(JSON.stringify({ etat }), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const PATIENTEZ = 'Merci de patienter : SiminkoTech, l’équipe de Siminko Market, va vous contacter.'
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
const depuis = (ms: number) => new Date(Date.now() - ms).toISOString()

// Aucune donnée du client n'est envoyée à ce service : seulement une alerte.
async function alerterWhatsApp() {
  const tel = Deno.env.get('CALLMEBOT_PHONE'), cle = Deno.env.get('CALLMEBOT_APIKEY')
  if (!tel || !cle) return console.error('WhatsApp non configuré')
  const texte = `Siminko Market : un client attend votre réponse. Ouvrez Messages : ${Deno.env.get('SITE_URL') ?? ''}/admin`
  const r = await fetch(`https://api.callmebot.com/whatsapp.php?${new URLSearchParams({ phone: tel, text: texte, apikey: cle })}`, { signal: AbortSignal.timeout(10000) })
  if (!r.ok) console.error('WhatsApp refusé', r.status)
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const jeton = req.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
  const { data: { user } } = await db.auth.getUser(jeton)
  if (!user) return fin('connexion requise', 401)

  const { data } = await db.from('messages').select('id,auteur,cree_le').eq('client_id', user.id).order('id', { ascending: false }).limit(1)
  const dernier = data?.[0]
  if (!dernier || dernier.auteur !== 'client') return fin('rien à faire')
  const { data: p } = await db.from('presence').select('vu_le').maybeSingle()
  const present = !!p && p.vu_le > depuis(120000)
  // Vendeur présent : on lui laisse 3 minutes.
  if (present && dernier.cree_le > depuis(180000)) return fin('vendeur disponible')

  // Un seul message d'attente et une seule alerte WhatsApp par client toutes les 30 minutes.
  const { count: recentes } = await db.from('messages').select('id', { count: 'exact', head: true }).eq('client_id', user.id).eq('auteur', 'ia').gt('cree_le', depuis(1800000))
  if (recentes) return fin('déjà prévenu')
  const { error } = await db.from('messages').insert({ client_id: user.id, auteur: 'ia', texte: PATIENTEZ, transmis: true, reponse_a: dernier.id })
  if (error) return fin('déjà répondu')
  try { await alerterWhatsApp() } catch (e) { console.error(e) }
  return fin('répondu')
})

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import EditeurCategories from './Categories'
import { fcfa, type Produit } from './data'
import { argent } from './pays'
import { FOURNISSEURS, cout, type Source } from './sources'
import { supabase } from './supabase'
import type { Vue } from './Tableau'

type Cmd = { id: number; nom: string; telephone: string; adresse: string; total: number; devise: string; statut: string; paiement: string; preuve: string | null; lignes: { produit_id: number; quantite: number }[] }
const TITRES: Partial<Record<Vue, string>> = { paiements: 'Paiements', livraisons: 'Livraisons & suivi', clients: 'Clients', achats: 'Achats fournisseurs', fournisseurs: 'Fournisseurs', categories: 'Catégories', promotions: 'Promotions', utilisateurs: 'Utilisateurs' }
const bouton = 'rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white disabled:opacity-40'

const Grille = ({ titres, lignes }: { titres: string[]; lignes: ReactNode[][] }) => lignes.length
  ? <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr>{titres.map(t => <th key={t} className="p-2">{t}</th>)}</tr></thead><tbody>{lignes.map((l, i) => <tr key={i} className="border-t border-[#E8E7F3]">{l.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody></table></div>
  : <p>Aucune donnée pour le moment.</p>

export default function Modules({ vue, produits, sources, recharger }: { vue: Vue; produits: Produit[]; sources: Record<number, Source> | null; recharger: () => Promise<unknown> }) {
  const [cmds, setCmds] = useState<Cmd[]>([])
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const charger = useCallback(async () => {
    const { data, error } = await supabase.from('commandes').select('*, lignes(produit_id,quantite)').order('id', { ascending: false }).limit(500)
    if (error) setMessage('Chargement des commandes impossible.')
    else setCmds(data as Cmd[])
  }, [])
  useEffect(() => { setMessage(''); void charger(); void supabase.auth.getUser().then(r => setEmail(r.data.user?.email ?? '')) }, [vue, charger])
  if (!TITRES[vue]) return null

  async function enregistrer(table: 'commandes' | 'produits', id: number, valeurs: object) {
    setMessage('Enregistrement…')
    const { error } = await supabase.from(table).update(valeurs).eq('id', id).select().single()
    setMessage(error ? 'Modification refusée. Reconnectez-vous puis réessayez.' : 'Enregistré ✓')
    if (!error) await (table === 'commandes' ? charger() : recharger())
  }
  async function preuve(chemin: string) {
    const fenetre = window.open('', '_blank')
    const { data } = await supabase.storage.from('preuves').createSignedUrl(chemin, 600)
    if (data && fenetre) fenetre.location.href = data.signedUrl
    else { fenetre?.close(); setMessage('Capture introuvable.') }
  }
  const choix = (c: Cmd, cle: 'statut' | 'paiement', valeurs: string[]) => <select aria-label={cle} value={c[cle]} onChange={e => enregistrer('commandes', c.id, { [cle]: e.target.value })}>{valeurs.map(v => <option key={v}>{v}</option>)}</select>
  const nom = (id: number) => produits.find(p => p.id === id)?.nom ?? 'Produit supprimé'
  const lien = (s?: Source) => s ? <a className="text-[#6C2BD9] underline" href={s.lien} target="_blank" rel="noreferrer">{FOURNISSEURS[s.fournisseur]}</a> : 'Non renseigné'
  const clients = [...new Map(cmds.map(c => [c.telephone, c])).values()]

  let contenu: ReactNode
  if (vue === 'paiements') contenu = <Grille titres={['Commande', 'Client', 'Montant', 'Capture', 'Paiement']} lignes={cmds.map(c => [`#${c.id}`, c.nom, argent(c.total, c.devise), c.preuve ? <button className={bouton} onClick={() => preuve(c.preuve!)}>Voir</button> : 'Aucune', choix(c, 'paiement', ['attente', 'confirme', 'echoue'])])} />
  else if (vue === 'livraisons') contenu = <Grille titres={['Commande', 'Client', 'Téléphone', 'Adresse', 'Statut']} lignes={cmds.map(c => [`#${c.id}`, c.nom, c.telephone, c.adresse, choix(c, 'statut', ['nouvelle', 'payee', 'preparation', 'expedition', 'livree', 'annulee'])])} />
  else if (vue === 'clients') contenu = <Grille titres={['Nom', 'Téléphone', 'Adresse', 'Commandes']} lignes={clients.map(c => [c.nom, c.telephone, c.adresse, cmds.filter(x => x.telephone === c.telephone).length])} />
  else if (vue === 'achats') contenu = <Grille titres={['Commande', 'Produit', 'Qté', 'Coût estimé', 'Acheter chez']} lignes={cmds.filter(c => c.paiement === 'confirme' && ['nouvelle', 'payee', 'preparation'].includes(c.statut)).flatMap(c => c.lignes.map(l => { const s = sources?.[l.produit_id]; return [`#${c.id}`, nom(l.produit_id), l.quantite, s ? `${(cout(s) * l.quantite).toLocaleString('fr-FR')} GNF` : '—', lien(s)] }))} />
  else if (vue === 'fournisseurs') contenu = <Grille titres={['Produit', 'Fournisseur', 'Contact', 'Coût unitaire']} lignes={Object.values(sources ?? {}).map(s => [nom(s.produit_id), lien(s), s.contact || '—', `${cout(s).toLocaleString('fr-FR')} GNF`])} />
  else if (vue === 'categories') contenu = <EditeurCategories produits={produits} />
  else if (vue === 'promotions') contenu = <Grille titres={['Produit', 'Prix actuel', 'Ancien prix barré (FCFA), vide = pas de promotion']} lignes={produits.map(p => [p.nom, fcfa(p.prix),
    <form key={`${p.id}-${p.ancienPrix}`} className="flex gap-2" onSubmit={e => { e.preventDefault(); const v = Number(new FormData(e.currentTarget).get('v')); if (v && v <= p.prix) return setMessage('L’ancien prix doit dépasser le prix actuel.'); void enregistrer('produits', p.id, { ancien_prix: v || null }) }}><input name="v" type="number" min="1" aria-label={`Ancien prix de ${p.nom}`} defaultValue={p.ancienPrix} /><button className={bouton}>Enregistrer</button></form>])} />
  else contenu = <p>Compte connecté : <b>{email}</b> (administrateur). L’ajout d’autres utilisateurs n’est pas encore disponible.</p>

  return <section className="rounded-xl border border-[#E8E7F3] bg-white p-4"><h2 className="mb-3 text-xl font-bold">{TITRES[vue]}</h2><p role="status" className="mb-2 font-semibold text-[#6C2BD9]">{message}</p>{contenu}</section>
}

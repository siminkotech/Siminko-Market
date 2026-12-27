import Grille from './Liste'
import Annuaire from './Annuaire'
import Comptes from './Comptes'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import Statuts from './Statuts'
import EditeurCategories from './Categories'
import { fcfa, type Produit } from './data'
import { argent } from './pays'
import { FOURNISSEURS, complet, cout, type Source } from './sources'
import { supabase } from './supabase'
import type { Vue } from './Tableau'

type Cmd = { id: number; nom: string; telephone: string; adresse: string; total: number; devise: string; statut: string; paiement: string; preuve: string | null; pays: string | null; lignes: { produit_id: number; quantite: number }[] }
const TITRES: Partial<Record<Vue, string>> = { paiements: 'Paiements', livraisons: 'Livraisons & suivi', clients: 'Clients', achats: 'Achats fournisseurs', fournisseurs: 'Fournisseurs', categories: 'Catégories', promotions: 'Promotions', utilisateurs: 'Utilisateurs' }
const bouton = 'rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white disabled:opacity-40'

export default function Modules({ vue, produits, sources, recharger }: { vue: Vue; produits: Produit[]; sources: Record<number, Source> | null; recharger: () => Promise<unknown> }) {
  const [cmds, setCmds] = useState<Cmd[]>([])
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [filtre, setFiltre] = useState('')
  useEffect(() => setFiltre(''), [vue])
  const charger = useCallback(async () => {
    const tout: Cmd[] = []
    for (let i = 0; ; i += 1000) {
      const { data, error } = await supabase.from('commandes').select('*, lignes(produit_id,quantite)').order('id', { ascending: false }).range(i, i + 999)
      if (error) return setMessage('Chargement des commandes impossible.')
      tout.push(...(data as Cmd[]))
      if (data.length < 1000) break
    }
    setCmds(tout)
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
  const choix = (c: Cmd, cle: 'statut' | 'paiement') => <Statuts key={`${cle}-${c.id}`} c={c} cles={[cle]} apres={charger} />
  const nom = (id: number) => produits.find(p => p.id === id)?.nom ?? 'Produit supprimé'
  const lien = (s?: Source) => s ? <a className="text-[#6C2BD9] underline" href={s.lien} target="_blank" rel="noreferrer">{FOURNISSEURS[s.fournisseur]}</a> : 'Non renseigné'
  const numero = (t: string) => t.replace(/\D/g, '')
  const nombre = new Map<string, number>()
  for (const c of cmds) nombre.set(numero(c.telephone), (nombre.get(numero(c.telephone)) ?? 0) + 1)
  const clients = [...new Map(cmds.map(c => [numero(c.telephone), c])).values()].filter(c => !filtre || c.pays === filtre)
  const aAcheter = cmds.filter(c => c.paiement === 'confirme' && ['nouvelle', 'payee', 'preparation'].includes(c.statut) && (!filtre || c.statut === filtre))
  const choisir = (libelle: string, options: [string, string][]) => <select aria-label={libelle} value={filtre} onChange={e => setFiltre(e.target.value)} className="mb-2 rounded-lg border border-ink/20 bg-white px-3 py-2"><option value="">{libelle} : tous</option>{options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>

  let contenu: ReactNode
  if (vue === 'paiements') contenu = <Grille titres={['Commande', 'Client', 'Montant', 'Capture', 'Paiement']} lignes={cmds.map(c => [`#${c.id}`, c.nom, <b className="montant">{argent(c.total, c.devise)}</b>, c.preuve ? <button className={bouton} onClick={() => preuve(c.preuve!)}>Voir</button> : 'Aucune', choix(c, 'paiement')])} />
  else if (vue === 'livraisons') contenu = <Grille titres={['Commande', 'Client', 'Téléphone', 'Adresse', 'Statut']} lignes={cmds.map(c => [`#${c.id}`, c.nom, c.telephone, c.adresse, choix(c, 'statut')])} />
  else if (vue === 'clients') contenu = <Grille titres={['Nom', 'Téléphone', 'Adresse', 'Commandes']} lignes={clients.map(c => [c.nom, c.telephone, c.adresse, nombre.get(numero(c.telephone))!])} />
  else if (vue === 'achats') contenu = <Grille titres={['Commande', 'Produit', 'Qté', 'Coût estimé', 'Acheter chez']} lignes={aAcheter.flatMap(c => c.lignes.map(l => { const s = sources?.[l.produit_id]; return [`#${c.id}`, nom(l.produit_id), l.quantite, s && complet(s) ? `${(cout(s) * l.quantite).toLocaleString('fr-FR')} GNF` : 'Coût incomplet', lien(s)] }))} />
  else if (vue === 'fournisseurs') contenu = <Grille titres={['Produit', 'Fournisseur', 'Contact', 'Coût unitaire']} lignes={Object.values(sources ?? {}).map(s => [nom(s.produit_id), lien(s), s.contact || '—', complet(s) ? `${cout(s).toLocaleString('fr-FR')} GNF` : 'Coût incomplet'])} />
  else if (vue === 'categories') contenu = <EditeurCategories produits={produits} />
  else if (vue === 'promotions') contenu = <Grille titres={['Produit', 'Prix actuel', 'Ancien prix barré (FCFA), vide = pas de promotion']} lignes={produits.map(p => [p.nom, <b className="montant">{p.prixGnf ? fcfa(p.prix) : 'Prix à saisir'}</b>,
    <form key={`${p.id}-${p.ancienPrix}`} className="flex gap-2" onSubmit={e => { e.preventDefault(); const v = Number(new FormData(e.currentTarget).get('v')); if (v && v <= p.prix) return setMessage('L’ancien prix doit dépasser le prix actuel.'); void enregistrer('produits', p.id, { ancien_prix: v || null }) }}><input name="v" type="number" min="1" aria-label={`Ancien prix de ${p.nom}`} defaultValue={p.ancienPrix} /><button className={bouton}>Enregistrer</button><button type="reset" className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700">Annuler</button></form>])} />
  else contenu = <><p className="mb-3">Compte connecté : <b>{email}</b> (administrateur).</p><Comptes /></>

  return <section className="rounded-xl border border-[#E8E7F3] bg-white p-4"><h2 className="mb-3 text-xl font-bold">{TITRES[vue]}</h2><p role="status" className="mb-2 font-semibold text-[#6C2BD9]">{message}</p>{vue === 'fournisseurs' && <Annuaire />}{vue === 'clients' && choisir('Pays', [['gn', 'Guinée'], ['sn', 'Sénégal'], ['ci', 'Côte d’Ivoire']])}{vue === 'achats' && choisir('Statut', [['nouvelle', 'Nouvelle'], ['payee', 'Payée'], ['preparation', 'En préparation']])}{contenu}</section>
}

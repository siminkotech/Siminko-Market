import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import SuiviAchat from './SuiviAchat'
import { complet, cout, FOURNISSEURS, type Source } from './sources'
import { argent } from './pays'
import type { Produit } from './data'

type Ligne = { produit_id: number; taille: string; couleur: string; quantite: number }
type Cmd = { id: number; nom: string; telephone: string; adresse: string; pays: string | null; total: number; devise: string; statut: string; creee_le: string; lignes: Ligne[] }
type Achat = { commande_id: number; produit_id: number; taille: string; couleur: string; statut: string }
const PAYS_NOMS: Record<string, string> = { gn: 'Guinée', sn: 'Sénégal', ci: 'Côte d’Ivoire' }
const cle = (commande: number, l: { produit_id: number; taille: string; couleur: string }) => `${commande}|${l.produit_id}|${l.taille}|${l.couleur}`

export default function PageAchats({ produits, sources }: { produits: Produit[]; sources: Record<number, Source> | null }) {
  const [cmds, setCmds] = useState<Cmd[] | null>(null)
  const [etats, setEtats] = useState<Record<string, string>>({})
  const [filtre, setFiltre] = useState('a_acheter')
  const [erreur, setErreur] = useState('')

  const charger = useCallback(async () => {
    const tout: Cmd[] = []
    const achats: Achat[] = []
    for (let i = 0; ; i += 1000) {
      const { data, error } = await supabase.from('commandes').select('id,nom,telephone,adresse,pays,total,devise,statut,creee_le,lignes(produit_id,taille,couleur,quantite)')
        .eq('paiement', 'confirme').neq('statut', 'annulee').order('id').range(i, i + 999)
      if (error) return setErreur('Chargement des commandes impossible.')
      tout.push(...(data as unknown as Cmd[]))
      if (data.length < 1000) break
    }
    for (let i = 0; ; i += 1000) {
      const { data, error } = await supabase.from('achats').select('commande_id,produit_id,taille,couleur,statut').order('commande_id').order('produit_id').order('taille').order('couleur').range(i, i + 999)
      if (error) return setErreur('Chargement des achats impossible.')
      achats.push(...(data as Achat[]))
      if (data.length < 1000) break
    }
    setErreur('')
    setEtats(Object.fromEntries(achats.map(a => [cle(a.commande_id, a), a.statut])))
    setCmds(tout)
  }, [])
  useEffect(() => { void charger() }, [charger])

  if (!cmds) return <p role="status">{erreur || 'Chargement…'}</p>
  const lignes = cmds.flatMap(c => c.lignes.map(l => {
    // Sans suivi enregistré, une commande déjà expédiée ou livrée n'est plus à acheter.
    const etat = etats[cle(c.id, l)] ?? (['expedition', 'livree'].includes(c.statut) ? '' : 'a_acheter')
    return { c, l, etat }
  })).filter(x => !filtre || x.etat === filtre)

  return (
    <div className="space-y-3">
      <select aria-label="État de l’achat" value={filtre} onChange={e => setFiltre(e.target.value)} className="rounded-lg border border-ink/20 bg-white px-3 py-2">
        <option value="a_acheter">À acheter</option><option value="achete">Achetés et payés</option><option value="expedie">Expédiés</option><option value="recu">Reçus</option><option value="">Tous les achats</option>
      </select>
      <p role="status">{erreur || (!lignes.length && 'Aucun article dans cette liste. Seules les commandes au paiement confirmé apparaissent.')}</p>
      {lignes.map(({ c, l }) => {
        const p = produits.find(x => x.id === l.produit_id)
        const s = sources?.[l.produit_id]
        return (
          <article key={cle(c.id, l)} className="rounded-lg border border-ink/10 p-3 text-sm">
            <p className="text-base font-bold">{l.quantite} × {p?.nom ?? `Article n° ${l.produit_id}`}</p>
            <p className="font-semibold">Taille : {l.taille || 'sans objet'} · Couleur : {l.couleur || 'sans objet'}</p>
            <p>Commande n° {c.id} du {new Date(c.creee_le).toLocaleDateString('fr-FR')}, {argent(c.total, c.devise)}</p>
            <p>Client : {c.nom}, {c.telephone}, {c.adresse}{c.pays && `, ${PAYS_NOMS[c.pays] ?? c.pays}`}</p>
            {s ? <>
              <p>Fournisseur : {FOURNISSEURS[s.fournisseur]}, contact : {s.contact || 'non renseigné'}. <a className="font-semibold underline" href={s.lien} target="_blank" rel="noreferrer">Ouvrir l’article</a></p>
              <p>Prix d’achat : {s.achat_usd} USD l’unité, soit {(s.achat_usd * l.quantite).toFixed(2)} USD. Coût complet estimé : {complet(s) ? `${(cout(s) * l.quantite).toLocaleString('fr-FR')} GNF` : 'incomplet'}</p>
            </> : <p className="font-semibold text-red-700">Fournisseur non renseigné : ajoutez le lien dans Produits.</p>}
            <SuiviAchat commande_id={c.id} produit_id={l.produit_id} taille={l.taille} couleur={l.couleur} apres={charger} />
          </article>
        )
      })}
    </div>
  )
}

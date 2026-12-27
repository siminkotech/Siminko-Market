import { useCallback, useEffect, useState } from 'react'
import Statuts, { LISTES } from './Statuts'
import Pagination, { PAR_PAGE } from './Pagination'
import SuiviAchat from './SuiviAchat'
import { argent } from './pays'
import { FOURNISSEURS, useSources } from './sources'
import { supabase } from './supabase'
import { options } from './variantes'

type Commande = { id: number; code?: string; nom: string; telephone: string; adresse: string; total: number; statut: string; paiement: string; paiement_mode: string; devise: string; preuve: string | null; jeton?: string | null; depot_signale_le?: string | null; pays: string | null; creee_le: string; lignes: { quantite: number; produit_id: number; taille?: string; couleur?: string; produits: { nom: string } | null }[] }

export default function Commandes() {
  const [liste, setListe] = useState<Commande[]>([])
  const { sources } = useSources()
  const [erreur, setErreur] = useState('')
  const [images, setImages] = useState<Record<string, string>>({})
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [q, setQ] = useState('')
  const [statut, setStatut] = useState('')
  const [paiement, setPaiement] = useState('')
  const charger = useCallback(async () => {
    let r = supabase.from('commandes').select('*, lignes(*, produits(nom))', { count: 'exact' })
    const t = q.replace(/[^\p{L}\p{N} +-]/gu, '').trim()
    if (t) r = r.or(`nom.ilike.%${t}%,telephone.ilike.%${t}%${/^\d{1,15}$/.test(t) ? `,id.eq.${t}` : ''}`)
    if (statut) r = r.eq('statut', statut)
    if (paiement) r = r.eq('paiement', paiement)
    const { data, error, count } = await r.order('id', { ascending: false }).range(page * PAR_PAGE, page * PAR_PAGE + PAR_PAGE - 1)
    // Dernière ligne d'une page supprimée : revenir à la précédente.
    if (page > 0 && (error || !data?.length)) return setPage(page - 1)
    setErreur(error ? 'Impossible de charger les commandes.' : '')
    if (!data) return
    setTotal(count ?? data.length)
    setListe(data as Commande[])
    const chemins = (data as Commande[]).flatMap(c => (c.preuve ? [c.preuve] : []))
    if (!chemins.length) return
    const liens = await supabase.storage.from('preuves').createSignedUrls(chemins, 3600)
    setImages(Object.fromEntries((liens.data ?? []).map(l => [l.path ?? '', l.signedUrl ?? ''])))
  }, [page, q, statut, paiement])
  useEffect(() => { const id = setTimeout(() => void charger(), 250); return () => clearTimeout(id) }, [charger])

  async function supprimer(c: Commande) {
    const attention = c.paiement === 'confirme' ? '\nATTENTION : son paiement est confirmé, elle sortira du chiffre d’affaires.' : c.preuve || c.depot_signale_le ? '\nATTENTION : le client déclare avoir payé.' : ''
    if (!window.confirm(`Supprimer la commande n° ${c.id} de ${c.nom} ?${attention}`)) return
    const { data, error } = await supabase.rpc('supprimer_commande', { p_id: c.id })
    if (error || !data) return setErreur(`Suppression impossible de la commande n° ${c.id}.`)
    await charger()
  }

  return (
    <section className="space-y-2">
      <h2 className="text-xl font-extrabold">Commandes</h2>
      <div className="flex flex-wrap gap-2">
        <input type="search" aria-label="Rechercher une commande" placeholder="Nom, téléphone ou numéro" value={q} onChange={e => { setQ(e.target.value); setPage(0) }} className="rounded-lg border border-ink/20 bg-white px-3 py-2" />
        <select aria-label="Filtrer par statut" value={statut} onChange={e => { setStatut(e.target.value); setPage(0) }} className="rounded-lg border border-ink/20 bg-white px-3 py-2"><option value="">Tous les statuts</option>{Object.entries(LISTES.statut).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
        <select aria-label="Filtrer par paiement" value={paiement} onChange={e => { setPaiement(e.target.value); setPage(0) }} className="rounded-lg border border-ink/20 bg-white px-3 py-2"><option value="">Tous les paiements</option>{Object.entries(LISTES.paiement).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
      </div>
      <p role="status">{erreur || (!liste.length && 'Aucune commande trouvée.')}</p>
      {liste.map(c => (
        <article key={c.id} className="rounded-lg bg-white p-3 text-sm">
          <p className="font-semibold">N° {c.id}, {c.nom}, <span className="montant">{argent(c.total, c.devise)}</span> ({c.paiement_mode}, {c.pays})</p>
          <p>{c.telephone}, {c.adresse}</p>
          {c.code && <p>Code de suivi : <span className="select-all font-semibold">{c.code}</span> (à donner seulement au client, sur son numéro)</p>}
          {c.jeton && !c.preuve && <p className="font-bold text-red-700">{c.depot_signale_le ? 'Dépôt signalé par le client, capture manquante' : 'En attente de paiement'}</p>}
          <ul>
            {c.lignes.map(l => (
              <li key={`${l.produit_id}|${l.taille}|${l.couleur}`}>{l.quantite} × {l.produits?.nom}
                {(l.taille || l.couleur) && <strong> ({options(l.taille ?? '', l.couleur ?? '')})</strong>}
                {sources?.[l.produit_id] && <> <a href={sources[l.produit_id].lien} target="_blank" rel="noreferrer" className="font-semibold underline">Acheter sur {FOURNISSEURS[sources[l.produit_id].fournisseur]}</a></>}
                {c.paiement === 'confirme' && <SuiviAchat commande_id={c.id} produit_id={l.produit_id} taille={l.taille ?? ''} couleur={l.couleur ?? ''} apres={charger} />}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-3 rounded-lg border border-ink/10 p-2">
            {c.preuve && images[c.preuve] && (
              <a href={images[c.preuve]} target="_blank" rel="noreferrer" className="shrink-0">
                <img src={images[c.preuve]} alt={`Capture de paiement, commande ${c.id}`} className="h-28 w-20 rounded object-cover" />
              </a>
            )}
            <dl>
              <dt>Montant à retrouver</dt><dd className="montant text-xl">{argent(c.total, c.devise)}</dd>
              <dt className="mt-1">Commande passée le</dt>
              <dd className="font-semibold">{new Date(c.creee_le).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
              {!(c.preuve && images[c.preuve]) && <dd>Pas de capture disponible</dd>}
            </dl>
          </div>
          <div className="mt-2"><Statuts c={c} cles={['statut', 'paiement']} apres={charger} /></div>
          <button type="button" className="mt-2 rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700" onClick={() => void supprimer(c)}>Supprimer la commande</button>
        </article>
      ))}
      <Pagination page={page} total={total} aller={setPage} />
    </section>
  )
}

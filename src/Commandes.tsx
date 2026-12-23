import { useCallback, useEffect, useState } from 'react'
import { argent } from './pays'
import { FOURNISSEURS, useSources } from './sources'
import { supabase } from './supabase'
import { options } from './variantes'

type Commande = { id: number; nom: string; telephone: string; adresse: string; total: number; statut: string; paiement: string; paiement_mode: string; devise: string; preuve: string | null; pays: string | null; creee_le: string; lignes: { quantite: number; produit_id: number; taille?: string; couleur?: string; produits: { nom: string } | null }[] }

export default function Commandes() {
  const [liste, setListe] = useState<Commande[]>([])
  const { sources } = useSources()
  const [erreur, setErreur] = useState('')
  const [images, setImages] = useState<Record<string, string>>({})
  const charger = useCallback(async () => {
    const { data, error } = await supabase.from('commandes').select('*, lignes(*, produits(nom))').order('id', { ascending: false }).limit(50)
    setErreur(error ? 'Impossible de charger les commandes.' : '')
    if (!data) return
    setListe(data as Commande[])
    const chemins = (data as Commande[]).flatMap(c => (c.preuve ? [c.preuve] : []))
    if (!chemins.length) return
    const liens = await supabase.storage.from('preuves').createSignedUrls(chemins, 3600)
    setImages(Object.fromEntries((liens.data ?? []).map(l => [l.path ?? '', l.signedUrl ?? ''])))
  }, [])
  useEffect(() => { void charger() }, [charger])

  async function changer(id: number, valeurs: { statut?: string; paiement?: string }) {
    const { error } = await supabase.from('commandes').update(valeurs).eq('id', id)
    if (error) return setErreur('Modification refusée.')
    await charger()
  }
  const choix = (id: number, cle: 'statut' | 'paiement', valeur: string, options: string[]) => (
    <select aria-label={cle} value={valeur} className="rounded border border-ink/20 p-1" onChange={e => changer(id, { [cle]: e.target.value })}>
      {options.map(o => <option key={o}>{o}</option>)}
    </select>
  )

  return (
    <section className="space-y-2">
      <h2 className="text-xl font-extrabold">Commandes</h2>
      <p role="status">{erreur || (!liste.length && 'Aucune commande.')}</p>
      {liste.map(c => (
        <article key={c.id} className="rounded-lg bg-white p-3 text-sm">
          <p className="font-semibold">N° {c.id}, {c.nom}, {argent(c.total, c.devise)} ({c.paiement_mode}, {c.pays})</p>
          <p>{c.telephone}, {c.adresse}</p>
          <ul>
            {c.lignes.map(l => (
              <li key={`${l.produit_id}|${l.taille}|${l.couleur}`}>{l.quantite} × {l.produits?.nom}
                {(l.taille || l.couleur) && <strong> ({options(l.taille ?? '', l.couleur ?? '')})</strong>}
                {sources?.[l.produit_id] && <> <a href={sources[l.produit_id].lien} target="_blank" rel="noreferrer" className="font-semibold underline">Acheter sur {FOURNISSEURS[sources[l.produit_id].fournisseur]}</a></>}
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
              <dt>Montant à retrouver</dt><dd className="text-xl font-extrabold">{argent(c.total, c.devise)}</dd>
              <dt className="mt-1">Commande passée le</dt>
              <dd className="font-semibold">{new Date(c.creee_le).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
              {!(c.preuve && images[c.preuve]) && <dd>Pas de capture disponible</dd>}
            </dl>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            Commande {choix(c.id, 'statut', c.statut, ['nouvelle', 'payee', 'preparation', 'expedition', 'livree', 'annulee'])}
            Paiement {choix(c.id, 'paiement', c.paiement, ['attente', 'confirme', 'echoue'])}
          </div>
        </article>
      ))}
    </section>
  )
}

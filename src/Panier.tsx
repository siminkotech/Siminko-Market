import { useState, type FormEvent } from 'react'
import { fcfa } from './data'
import { changerQuantite, usePanier, viderPanier } from './panierStore'
import { supabase, useProduits } from './supabase'

const champ = 'w-full rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Panier() {
  const { produits, etat } = useProduits()
  const panier = usePanier()
  const [message, setMessage] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const lignes = produits.filter(p => panier[p.id])
  const dispo = lignes.filter(p => !p.rupture)
  const total = dispo.reduce((s, p) => s + p.prix * panier[p.id], 0)

  async function commander(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setEnvoi(true)
    const { data, error } = await supabase.rpc('creer_commande', {
      p_articles: dispo.map(p => ({ produit_id: p.id, quantite: panier[p.id] })),
      p_nom: f.get('nom'), p_telephone: f.get('tel'), p_adresse: f.get('adresse'), p_mode: f.get('mode'),
    })
    setEnvoi(false)
    if (error) return setMessage('Commande refusée. Vérifiez vos informations ou réessayez plus tard.')
    viderPanier()
    setMessage(`Commande n° ${data} enregistrée. Paiement en attente : nous vous contacterons. Ne payez rien avant.`)
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-extrabold">Panier</h1>
      <p role="status">{message || etat || (!lignes.length && 'Votre panier est vide.')}</p>
      {lignes.map(p => (
        <div key={p.id} className="flex items-center gap-3 rounded-lg bg-white p-3">
          <span className="flex-1">{p.nom}<span className="block text-sm">{p.rupture ? 'En rupture, non commandé' : fcfa(p.prix * panier[p.id])}</span></span>
          <button aria-label="Diminuer" className="px-3 text-xl" onClick={() => changerQuantite(p.id, panier[p.id] - 1)}>−</button>
          <span>{panier[p.id]}</span>
          <button aria-label="Augmenter" className="px-3 text-xl" onClick={() => changerQuantite(p.id, panier[p.id] + 1)}>+</button>
          <button className="text-sm underline" onClick={() => changerQuantite(p.id, 0)}>Retirer</button>
        </div>
      ))}
      {dispo.length > 0 && (
        <form onSubmit={commander} className="space-y-2">
          <p className="text-xl font-semibold">Total : {fcfa(total)}</p>
          <input name="nom" required minLength={2} aria-label="Nom" placeholder="Nom" className={champ} />
          <input name="tel" type="tel" required minLength={8} aria-label="Téléphone" placeholder="Téléphone" className={champ} />
          <textarea name="adresse" required minLength={5} aria-label="Adresse de livraison" placeholder="Adresse de livraison" className={champ} />
          <select name="mode" aria-label="Moyen de paiement" className={champ}>
            <option value="orange">Orange Money</option><option value="mtn">MTN Money</option><option value="wave">Wave</option>
          </select>
          <button disabled={envoi} className="w-full rounded-lg bg-indigo px-4 py-3 font-semibold text-white disabled:opacity-50">Commander</button>
        </form>
      )}
    </div>
  )
}

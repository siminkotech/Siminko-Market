import { useState, type FormEvent } from 'react'
import { argent, PAYS, useBoutique, usePays } from './pays'
import { useReglages } from './reglagesStore'
import { changerQuantite, usePanier, viderPanier } from './panierStore'
import { supabase } from './supabase'

const champ = 'w-full rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Panier() {
  const { produits, etat } = useBoutique()
  const pays = usePays()
  const reglages = useReglages()
  const infos = { ...PAYS[pays], numero: reglages[pays] }
  const [numero, setNumero] = useState(0)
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
      p_nom: f.get('nom'), p_telephone: f.get('tel'), p_adresse: f.get('adresse'), p_pays: pays,
    })
    setEnvoi(false)
    if (error) return setMessage('Commande refusée. Vérifiez vos informations ou réessayez plus tard.')
    viderPanier()
    setNumero(data)
    setMessage(`Commande n° ${data} enregistrée. ` + (infos.numero
      ? `Envoyez ${argent(total, infos.devise)} par ${infos.moyen} au ${infos.numero}, puis envoyez-nous la preuve avec le numéro de commande.`
      : 'Nous vous contacterons pour le paiement. Ne payez rien avant.'))
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-extrabold">Panier</h1>
      <p role="status">{message || etat || (!lignes.length && 'Votre panier est vide.')}</p>
      {numero > 0 && reglages.whatsapp && <a className="block rounded-lg bg-sun p-3 text-center font-semibold" href={`https://wa.me/${reglages.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Preuve de paiement, commande n° ${numero}`)}`}>Envoyer la preuve sur WhatsApp</a>}
      {lignes.map(p => (
        <div key={p.id} className="flex items-center gap-3 rounded-lg bg-white p-3">
          <span className="flex-1">{p.nom}<span className="block text-sm">{p.rupture ? 'En rupture, non commandé' : argent(p.prix * panier[p.id], infos.devise)}</span></span>
          <button aria-label="Diminuer" className="px-3 text-xl" onClick={() => changerQuantite(p.id, panier[p.id] - 1)}>−</button>
          <span>{panier[p.id]}</span>
          <button aria-label="Augmenter" className="px-3 text-xl" onClick={() => changerQuantite(p.id, panier[p.id] + 1)}>+</button>
          <button className="text-sm underline" onClick={() => changerQuantite(p.id, 0)}>Retirer</button>
        </div>
      ))}
      {dispo.length > 0 && (
        <form onSubmit={commander} className="space-y-2">
          <p className="text-xl font-semibold">Total : {argent(total, infos.devise)}</p>
          <input name="nom" required minLength={2} aria-label="Nom" placeholder="Nom" className={champ} />
          <input name="tel" type="tel" required minLength={8} aria-label="Téléphone" placeholder="Téléphone" className={champ} />
          <textarea name="adresse" required minLength={5} aria-label="Adresse de livraison" placeholder="Adresse de livraison" className={champ} />
          <p className="text-sm">Livraison : {infos.nom}. Paiement par {infos.moyen}.</p>
          <button disabled={envoi} className="w-full rounded-lg bg-indigo px-4 py-3 font-semibold text-white disabled:opacity-50">Commander</button>
        </form>
      )}
    </div>
  )
}

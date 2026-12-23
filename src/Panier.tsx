import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { argent, PAYS, useBoutique, usePays } from './pays'
import { useReglages } from './reglagesStore'
import { changerQuantite, usePanier, viderPanier } from './panierStore'
import { enregistrerPaiement, usePaiement } from './paiementStore'

const champ = 'w-full rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Panier() {
  const { produits, etat } = useBoutique()
  const pays = usePays()
  const reglages = useReglages()
  const infos = { ...PAYS[pays], numero: reglages[pays] }
  const paiement = usePaiement()
  const aller = useNavigate()
  const panier = usePanier()
  const lignes = produits.filter(p => panier[p.id])
  const dispo = lignes.filter(p => !p.rupture)
  const total = dispo.reduce((s, p) => s + p.prix * panier[p.id], 0)

  function continuer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const champTexte = (cle: string) => String(f.get(cle)).trim()
    enregistrerPaiement({
      nom: champTexte('nom'), tel: champTexte('tel'), adresse: champTexte('adresse'), pays,
      // Un client qui a déjà envoyé l'argent ne doit pas être invité à payer une seconde fois.
      ...(paiement?.etape === 2 && paiement.pays === pays ? { etape: 2 as const, total: paiement.total } : { etape: 1 as const }),
    })
    aller('/paiement')
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-extrabold">Panier</h1>
      <p role="status">{etat || (!lignes.length && 'Votre panier est vide.')}</p>
      {paiement && paiement.etape > 1 && (
        <Link to="/paiement" className="block rounded-lg bg-sun p-3 text-center font-semibold">
          {paiement.etape === 3 ? 'Envoyer ma dernière commande sur WhatsApp' : 'Reprendre mon paiement en cours'}
        </Link>
      )}
      {lignes.map(p => (
        <div key={p.id} className="flex items-center gap-3 rounded-lg bg-white p-3">
          <span className="flex-1">{p.nom}<span className="block text-sm">{p.rupture ? 'En rupture, non commandé' : argent(p.prix * panier[p.id], infos.devise)}</span></span>
          <button aria-label="Diminuer" className="px-3 text-xl" onClick={() => changerQuantite(p.id, panier[p.id] - 1)}>−</button>
          <span>{panier[p.id]}</span>
          <button aria-label="Augmenter" className="px-3 text-xl" onClick={() => changerQuantite(p.id, panier[p.id] + 1)}>+</button>
          <button className="text-sm underline" onClick={() => changerQuantite(p.id, 0)}>Retirer</button>
        </div>
      ))}
      {dispo.length > 0 && !(paiement?.etape === 3 && paiement.echec) && (
        <form onSubmit={continuer} className="space-y-2">
          <p className="text-xl font-semibold">Total : {argent(total, infos.devise)}</p>
          <h2 className="text-xl font-extrabold">Livraison</h2>
          <input name="nom" required minLength={2} maxLength={80} aria-label="Nom" placeholder="Nom" autoComplete="name" defaultValue={paiement?.nom} className={champ} />
          <input name="tel" type="tel" required pattern="\+?[0-9 ]{8,20}" title="Chiffres et espaces, avec + au début si besoin" aria-label="Téléphone" placeholder="Téléphone" autoComplete="tel" defaultValue={paiement?.tel} className={champ} />
          <textarea name="adresse" required minLength={5} maxLength={300} aria-label="Adresse de livraison" placeholder="Adresse de livraison" defaultValue={paiement?.adresse} className={champ} />
          {!infos.numero && reglages.gn && <p role="alert">Le paiement n’est pas encore ouvert pour ce pays ({infos.nom}). Vous pouvez voir les prix ; pour payer maintenant, choisissez la Guinée.</p>}
          <button disabled={!infos.numero} className="w-full rounded-lg bg-indigo px-4 py-3 font-semibold text-white disabled:opacity-50">Payer avec {infos.moyen}</button>
        </form>
      )}
    </div>
  )
}

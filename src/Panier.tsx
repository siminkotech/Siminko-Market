import Champ from './Champ'
import { User, Phone, MapPin } from 'lucide-react'
import { api } from './api'
import { useTurnstile } from './Turnstile'
import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'
import { Link, useNavigate } from 'react-router-dom'
import { argent, PAYS, useBoutique, usePays } from './pays'
import { useReglages } from './reglagesStore'
import { changerQuantite, usePanier, viderPanier } from './panierStore'
import { enregistrerPaiement, usePaiement } from './paiementStore'
import { useInfos } from './Etiquettes'
import { lignesPanier, options } from './variantes'


export default function Panier() {
  const { produits, etat } = useBoutique()
  const pays = usePays()
  const reglages = useReglages()
  const infos = { ...PAYS[pays], numero: reglages[pays] }
  const paiement = usePaiement()
  const aller = useNavigate()
  const panier = usePanier()
  const fiches = useInfos()
  // Coordonnées du client connecté, pour ne pas les retaper.
  const [profil, setProfil] = useState<Record<string, string>>({})
  useEffect(() => { void supabase.auth.getSession().then(({ data }) => setProfil((data.session?.user.user_metadata ?? {}) as Record<string, string>)) }, [])
  const lignes = lignesPanier(produits, panier)
  const dispo = lignes.filter(l => !l.motif)
  const total = dispo.reduce((s, l) => s + l.p.prix * l.quantite, 0)

  const [envoi, setEnvoi] = useState(false)
  const verif = useTurnstile()
  const [erreur, setErreur] = useState('')

  async function continuer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const champTexte = (cle: string) => String(f.get(cle)).trim()
    const infosClient = { nom: champTexte('nom'), tel: champTexte('tel'), adresse: champTexte('adresse'), pays }
    const articles = dispo.map(l => ({ produit_id: l.p.id, quantite: l.quantite, taille: l.taille, couleur: l.couleur }))
    const signature = JSON.stringify([infosClient, articles])
    const ancienne = paiement && paiement.etape < 3 ? paiement : null
    // Même commande, ou argent déjà envoyé : on reprend, sans en créer une seconde.
    if (ancienne && (ancienne.etape === 2 || ancienne.commande.signature === signature)) return aller('/paiement')
    if (!verif.jeton) return setErreur('Terminez la vérification anti-robot, puis réessayez.')
    setEnvoi(true)
    setErreur('')
    const { data, statut } = await api<{ id: number; jeton: string; total: number; code: string }>('commande', { ...infosClient, articles, turnstile: verif.jeton })
    setEnvoi(false)
    verif.renouveler()
    if (!data) return setErreur(statut === 429 ? 'Trop d’essais en peu de temps. N’envoyez pas d’argent, réessayez dans une heure.' : 'La commande n’a pas été enregistrée. N’envoyez pas d’argent, réessayez dans un moment.')
    if (ancienne) void api('annuler', { id: ancienne.commande.id, jeton: ancienne.commande.jeton })
    const lignesTexte = dispo.map(l => `${l.quantite} × ${l.p.nom}${l.taille || l.couleur ? ` (${options(l.taille, l.couleur)})` : ''}`)
    enregistrerPaiement({ ...infosClient, etape: 1, commande: { id: data.id, jeton: data.jeton, total: data.total, code: data.code, signature, lignes: lignesTexte } })
    aller('/paiement')
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-extrabold">Panier</h1>
      <p role="status">{etat || (!lignes.length && 'Votre panier est vide.')}</p>
      {lignes.map(l => { const min = fiches.find(i => i.produit_id === l.p.id)?.moq ?? 1; return l.quantite < min ? <p key={`${l.p.id}${l.taille}${l.couleur}`} role="alert" className="font-semibold text-red-700">{l.p.nom} : minimum {min}. Augmentez la quantité avant de payer.</p> : null })}
      {paiement && paiement.etape > 1 && (
        <Link to="/paiement" className="block rounded-lg bg-sun p-3 text-center font-semibold">
          {paiement.etape === 3 ? 'Envoyer ma dernière commande sur WhatsApp' : 'Reprendre mon paiement en cours'}
        </Link>
      )}
      {lignes.map(({ cle, p, quantite, taille, couleur, motif }) => (
        <div key={cle} className="flex items-center gap-3 rounded-lg bg-white p-3">
          <span className="min-w-0 flex-1">
            <Link to={`/produit/${p.id}`}>{p.nom}</Link>
            {(taille || couleur) && <span className="block text-sm font-semibold">{options(taille, couleur)}</span>}
            <span className="block text-sm">{motif || argent(p.prix * quantite, infos.devise)}</span>
          </span>
          <button aria-label="Diminuer" className="px-3 text-xl" onClick={() => changerQuantite(cle, quantite - 1)}>−</button>
          <span>{quantite}</span>
          <button aria-label="Augmenter" className="px-3 text-xl" onClick={() => changerQuantite(cle, quantite + 1)}>+</button>
          <button className="text-sm underline" onClick={() => changerQuantite(cle, 0)}>Retirer</button>
        </div>
      ))}
      {dispo.length > 0 && (
        <form onSubmit={continuer} className="carte space-y-4">
          <p className="text-xl font-semibold">Total : {argent(total, infos.devise)}</p>
          <h2 className="text-xl font-extrabold">Livraison</h2>
          <Champ key={`nom-${profil.nom ?? ''}`} label="Nom complet" icone={User} name="nom" required minLength={2} maxLength={80} autoComplete="name" placeholder="Prénom et nom" defaultValue={paiement?.nom ?? profil.nom} />
          <Champ key={`tel-${profil.telephone ?? ''}`} label="Téléphone" icone={Phone} name="tel" type="tel" inputMode="tel" required pattern="\+?[0-9 ]{8,20}" autoComplete="tel" placeholder="+224 620 00 00 00" aide="Chiffres et espaces, avec + au début si besoin." defaultValue={paiement?.tel ?? profil.telephone} />
          <Champ long key={`adresse-${profil.adresse ?? ''}`} label="Adresse de livraison" icone={MapPin} name="adresse" required minLength={5} maxLength={300} autoComplete="street-address" placeholder="Quartier, commune, repère" defaultValue={paiement?.adresse ?? profil.adresse} />
          {!infos.numero && reglages.gn && <p role="alert">Le paiement n’est pas encore ouvert pour ce pays ({infos.nom}). Vous pouvez voir les prix ; pour payer maintenant, choisissez la Guinée.</p>}
          <p role="alert">{erreur}</p>
          {verif.widget}
          <button disabled={!infos.numero || envoi || (!verif.jeton && !paiement)} className="w-full rounded-lg bg-indigo px-4 py-3 font-semibold text-white disabled:opacity-50">{envoi ? 'Enregistrement…' : `Payer avec ${infos.moyen}`}</button>
        </form>
      )}
    </div>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { argent, PAYS, useBoutique, usePays } from './pays'
import { useReglages } from './reglagesStore'
import { usePanier, viderPanier } from './panierStore'
import { enregistrerPaiement, usePaiement } from './paiementStore'
import { supabase } from './supabase'
import { garderDerniere } from './derniereCommande'
import { lignesPanier, options } from './variantes'

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const COULEURS: Record<string, string> = { 'Orange Money': 'bg-[#ff7900]', Wave: 'bg-[#1dc8ff]' }
const bouton = 'block w-full rounded-lg bg-indigo px-4 py-3 text-center font-semibold text-white disabled:opacity-50'

function Etapes({ etape }: { etape: number }) {
  return (
    <ol className="grid grid-cols-3 gap-2">
      {['Payer', 'Téléverser', 'Envoyer'].map((nom, i) => (
        <li key={nom} aria-current={etape === i + 1 ? 'step' : undefined}
          className={`border-t-4 pt-2 text-sm ${i < etape ? 'border-sun' : 'border-ink/15'} ${etape === i + 1 ? 'font-semibold' : ''}`}>
          {i + 1}. {nom}
        </li>
      ))}
    </ol>
  )
}

function Copiable({ nom, affiche, valeur }: { nom: string; affiche: string; valeur: string }) {
  const [copie, setCopie] = useState('')
  async function copier() {
    try { await navigator.clipboard.writeText(valeur); setCopie('Copié') }
    catch { setCopie('Appuyez longtemps sur le texte') }
  }
  return (
    <div className="flex items-center justify-between gap-3 p-4">
      <p className="min-w-0 text-sm">{nom}
        <span className="block select-all break-words font-display text-2xl font-extrabold">{affiche}</span>
      </p>
      <button type="button" onClick={copier} className="shrink-0 rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold">
        <span aria-live="polite">{copie || 'Copier'}</span>
      </button>
    </div>
  )
}

export default function Paiement() {
  const paiement = usePaiement()
  const { produits, etat } = useBoutique()
  const pays = usePays()
  const reglages = useReglages()
  const panier = usePanier()
  const [capture, setCapture] = useState<File | null>(null)
  const [apercu, setApercu] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    if (!capture) return setApercu('')
    const url = URL.createObjectURL(capture)
    setApercu(url)
    return () => URL.revokeObjectURL(url)
  }, [capture])
  useEffect(() => { window.scrollTo(0, 0) }, [paiement?.etape])

  if (!paiement) return <Navigate to="/panier" replace />

  if (paiement.etape === 3) return (
    <div className="mx-auto max-w-lg space-y-4">
      <Etapes etape={3} />
      <h1 className="text-3xl font-extrabold">{paiement.echec ? 'Envoyez-nous votre commande' : `${paiement.titre} enregistrée`}</h1>
      <p role="status">{paiement.echec
        ? 'Le site n’a pas pu enregistrer la commande. Ne refaites pas de dépôt : envoyez-la sur WhatsApp avec votre capture.'
        : 'Votre capture est reçue. Nous vérifions le dépôt avant de préparer la livraison.'}</p>
      <a className={bouton} href={paiement.lien} target="_blank" rel="noreferrer">Envoyer sur WhatsApp</a>
      {!paiement.echec && <Link to="/suivi" className="block text-center font-semibold underline">Créer un compte pour suivre ma commande et écrire au vendeur</Link>}
      <p className="text-sm">Le message est déjà rédigé. Vous pouvez aussi joindre la capture dans la conversation WhatsApp.</p>
      <Link to="/" onClick={() => enregistrerPaiement(null)} className="block text-center underline">J’ai envoyé le message, retour à la boutique</Link>
    </div>
  )

  const moyen = PAYS[paiement.pays].moyen
  const devise = PAYS[paiement.pays].devise
  const numero = reglages[paiement.pays]
  if (etat || !numero) return <p role="status" className="text-center">{etat || 'Chargement du paiement…'} <Link to="/panier" className="underline">Retour au panier</Link></p>

  const dispo = lignesPanier(produits, panier).filter(l => !l.motif)
  if (pays !== paiement.pays || !dispo.length) return <Navigate to="/panier" replace />
  const total = dispo.reduce((s, l) => s + l.p.prix * l.quantite, 0)

  async function valider(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!paiement || !capture) return
    setEnvoi(true)
    const chemin = `${crypto.randomUUID()}.${TYPES[capture.type]}`
    const envoiImage = await supabase.storage.from('preuves').upload(chemin, capture)
    const { data, error } = envoiImage.error ? { data: null, error: envoiImage.error } : await supabase.rpc('commander_avec_preuve', {
      p_preuve: chemin,
      p_articles: dispo.map(l => ({ produit_id: l.p.id, quantite: l.quantite, taille: l.taille, couleur: l.couleur })),
      p_nom: paiement.nom, p_telephone: paiement.tel, p_adresse: paiement.adresse, p_pays: paiement.pays,
    })
    setEnvoi(false)
    // Le client a déjà payé : même en cas d'échec, il doit pouvoir nous envoyer sa commande.
    const titre = error ? 'Commande non enregistrée sur le site' : `Commande n° ${data}`
    const message = [
      titre,
      ...dispo.map(l => `${l.quantite} × ${l.p.nom}${l.taille || l.couleur ? ` (${options(l.taille, l.couleur)})` : ''}`),
      `Total : ${argent(total, devise)}`,
      `Nom : ${paiement.nom}`, `Téléphone : ${paiement.tel}`, `Adresse : ${paiement.adresse}`,
      `Paiement : ${moyen}`,
    ].join('\n')
    const tel = (reglages.whatsapp || numero).replace(/\D/g, '')
    enregistrerPaiement({ ...paiement, etape: 3, total, titre, echec: !!error, lien: `https://wa.me/${tel}?text=${encodeURIComponent(message)}` })
    if (!error) { garderDerniere(Number(data), paiement.tel); viderPanier() }
  }

  function choisirCapture(fichier?: File) {
    const valide = fichier && TYPES[fichier.type] && fichier.size <= 5 * 1024 * 1024
    setErreur(fichier && !valide ? 'Choisissez une image JPG, PNG ou WebP de 5 Mo maximum.' : '')
    setCapture(valide ? fichier : null)
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Etapes etape={paiement.etape} />
      <section className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
        <h1 className={`${COULEURS[moyen]} p-4 text-2xl font-extrabold text-ink`}>Paiement {moyen}</h1>
        <div className="divide-y-2 divide-dashed divide-ink/10">
          <Copiable nom="Montant exact à envoyer" affiche={argent(total, devise)} valeur={String(total)} />
          <Copiable nom={`Numéro ${moyen}`} affiche={numero} valeur={numero.replace(/\s/g, '')} />
        </div>
      </section>

      {paiement.etape === 1 ? (
        <>
          <p>Ouvrez {moyen} sur votre téléphone, envoyez le montant à ce numéro, puis faites une capture d’écran de la confirmation.</p>
          <p className="text-sm">Votre code secret se saisit uniquement dans {moyen}. Ce site ne vous le demandera jamais.</p>
          <button type="button" className={bouton} onClick={() => enregistrerPaiement({ ...paiement, etape: 2, total })}>J’ai envoyé l’argent</button>
          <Link to="/panier" className="block text-center underline">Modifier ma commande</Link>
        </>
      ) : (
        <form onSubmit={valider} className="space-y-3">
          {paiement.total !== undefined && paiement.total !== total && (
            <p role="alert" className="rounded-lg bg-sun/25 p-3">Le montant est passé de {argent(paiement.total, devise)} à {argent(total, devise)}. Contactez-nous avant tout nouveau dépôt.</p>
          )}
          <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-indigo/40 bg-white p-4 text-center focus-within:outline-3 focus-within:outline-sun">
            {apercu
              ? <img src={apercu} alt="Aperçu de votre capture" className="mx-auto mb-3 max-h-64 rounded-lg" />
              : null}
            <span className="font-semibold">{capture ? 'Changer de capture' : 'Choisir la capture du paiement'}</span>
            <span className="block text-sm">JPG, PNG ou WebP, 5 Mo maximum</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => choisirCapture(e.target.files?.[0])} />
          </label>
          <p role="alert">{erreur}</p>
          <button disabled={!capture || envoi} className={bouton}>{envoi ? 'Envoi en cours…' : 'Téléverser la capture'}</button>
          <button type="button" className="block w-full underline" onClick={() => enregistrerPaiement({ ...paiement, etape: 1 })}>Revoir le numéro et le montant</button>
        </form>
      )}
    </div>
  )
}

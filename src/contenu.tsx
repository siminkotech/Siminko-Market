import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'
import { envoyerPhotos, supprimerPhotos, urlPhoto } from './photos'

const CHAMPS = { editeur: ["Éditeur : nom complet ou société", ""], immatriculation: ["Immatriculation (RCCM, NIF)", ""], adresse: ["Adresse", ""], contact: ["Contact (téléphone, WhatsApp, e-mail)", ""], livraison: ["Livraison : délais par pays, retard, colis perdu", ""], annulation: ["Annulation", ""], retours: ["Retours : délai, cas acceptés, frais de renvoi", ""], remboursements: ["Remboursements : cas, délai, moyen", ""], conservation: ["Durée de conservation des données", ""], avantage1: ['Avantage 1 (vide = caché)', 'Paiement vérifié'], avantage2: ['Avantage 2', 'Prix annoncé avant paiement'], avantage3: ['Avantage 3', 'Suivi de votre commande'], avantage4: ['Avantage 4', 'Service client à votre écoute'], menuDemande: ['Menu : demande de prix', 'Demander un produit'], demandeTitre: ['Demande : titre', 'Dites-nous ce que vous cherchez'], demandeTexte: ['Demande : texte', 'Envoyez le lien ou la description du produit. Nous vous répondons avec un prix, et vous ne payez qu’après l’avoir accepté.'], nom: ['Nom de la boutique', 'Siminko Market'], annonce: ['Annonce en haut du site (vide = aucune)', ''], banTitre: ['Bannière : grand titre', 'Importez facilement des milliers de produits auprès de fournisseurs fiables.'], banSlogan: ['Bannière : phrase sous le titre', 'Développez votre activité grâce à une plateforme rapide, moderne et sécurisée.'], banBas: ['Bannière : bandeau du bas', 'Votre boutique en ligne, simple et sûre !'], bouton: ['Bouton de la bannière', 'Explorer les produits'], pied: ['Texte du pied de page', 'Siminko Market, le marché en ligne ouvert à tous.'], logo: ['Logo', ''], banniere: ['Image de la bannière', ''], couleur: ['Couleur principale', '#6b2bff'], sombre: ['Couleur sombre', '#071d49'], bandeau: ["Bandeau du haut", "Articles AliExpress et Alibaba · Orange Money et Wave"], recherche: ["Texte de la barre de recherche", "Que cherchez-vous aujourd’hui ?"], menuAccueil: ["Menu : accueil", "Accueil"], menuBoutique: ["Menu : boutique", "Boutique"], menuPromos: ["Menu : promotions", "Promotions"], menuFaq: ["Menu : FAQ", "FAQ"], menuContact: ["Menu : contact", "Contact"], bienvenue: ["Mot de bienvenue", "Bienvenue à toutes et à tous"], titreArticles: ["Titre des 4 articles", "À découvrir dans la boutique"], boutonArticles: ["Bouton sous les articles", "Voir tous les articles"], titreEtapes: ["Titre des étapes", "Comment commander"], etape1: ["Étape 1 : titre", "Choisissez"], etape1Texte: ["Étape 1 : texte", "Parcourez la boutique et ajoutez vos articles au panier."], etape2: ["Étape 2 : titre", "Payez"], etape2Texte: ["Étape 2 : texte", "Orange Money en Guinée, Wave au Sénégal et en Côte d’Ivoire, puis envoyez la capture du paiement."], etape3: ["Étape 3 : titre", "Suivez"], etape3Texte: ["Étape 3 : texte", "Votre paiement est vérifié, puis vous suivez votre commande en ligne."], titreMarche: ["Bloc du bas : titre", "Un marché en ligne pour tous, en Guinée et au-delà"], texteMarche: ["Bloc du bas : texte", "Siminko Market vous permet de commander des articles AliExpress et Alibaba depuis Conakry, le Sénégal ou la Côte d’Ivoire. Une question ? Nous sommes à votre écoute."], abonnement: ["Titre de l’abonnement", "Restez connectés !"], facebook: ["Facebook", ""], instagram: ["Instagram", ""], tiktok: ["TikTok", ""], youtube: ["YouTube", ""], whatsappLien: ["WhatsApp (https://wa.me/numéro)", ""], faq1: ["FAQ : comment commander ?", "Ajoutez les articles au panier, renseignez vos coordonnées, payez puis joignez la capture du paiement."], faq2: ["FAQ : comment payer ?", "Orange Money en Guinée, Wave au Sénégal et en Côte d’Ivoire."], faq3: ["FAQ : quand serai-je livré ?", "Le délai prévu est indiqué sur la fiche du produit."], faq4: ["FAQ : suivre ma commande", "Ouvrez « Suivi » avec votre numéro de commande et votre code de suivi."], mentions: ["Mentions légales : texte libre en plus", ""], confidentialite: ["Confidentialité", "Nous utilisons votre nom, téléphone, adresse et capture de paiement pour traiter votre commande, et votre e-mail si vous vous abonnez. Avec un compte, vos messages sont enregistrés. Cloudflare Turnstile vérifie que les formulaires ne sont pas remplis par un robot."], conditions: ["Conditions d’utilisation", "Une commande est traitée après vérification du paiement."] }
const GROUPES: [string, string[]][] = [["Général", ["nom", "annonce", "bandeau", "recherche", "pied"]], ["Menu", ["menuAccueil", "menuDemande", "demandeTitre", "demandeTexte", "menuBoutique", "menuPromos", "menuFaq", "menuContact"]], ["Page d’accueil", ["bienvenue", "banTitre", "banSlogan", "banBas", "avantage1", "avantage2", "avantage3", "avantage4", "bouton", "titreArticles", "boutonArticles", "titreEtapes", "etape1", "etape1Texte", "etape2", "etape2Texte", "etape3", "etape3Texte", "titreMarche", "texteMarche", "abonnement"]], ["Réseaux sociaux (lien complet https://, vide = caché)", ["facebook", "instagram", "tiktok", "youtube", "whatsappLien"]], ["Informations légales (un champ vide reste caché)", ["editeur", "immatriculation", "adresse", "contact", "livraison", "annulation", "retours", "remboursements", "conservation"]], ["Pages d’information", ["faq1", "faq2", "faq3", "faq4", "mentions", "confidentialite", "conditions"]]]
const LEGAUX = ["editeur", "immatriculation", "adresse", "contact", "livraison", "annulation", "retours", "remboursements", "conservation"]
const LONGS = [...LEGAUX, 'faq1', 'faq2', 'faq3', 'faq4', 'mentions', 'confidentialite', 'conditions']
const IMAGES = ['logo', 'banniere'] as const
const COULEURS = ['couleur', 'sombre'] as const
type Contenu = Record<keyof typeof CHAMPS, string>
const DEFAUT = Object.fromEntries(Object.entries(CHAMPS).map(([k, v]) => [k, v[1]])) as Contenu

// Sans la table (contenu.sql non exécuté), la boutique garde ses textes d’origine.
let memoire: Contenu | null = null

export function useContenu() {
  const [contenu, setContenu] = useState(memoire ?? DEFAUT)
  const [etat, setEtat] = useState<'attente' | 'pret' | 'absent'>(memoire ? 'pret' : 'attente')
  useEffect(() => {
    void supabase.from('contenu').select('*').then(({ data, error }) => {
      if (error) return setEtat('absent')
      memoire = { ...DEFAUT, ...Object.fromEntries(data.map(l => [l.cle, l.valeur])) }
      if (memoire!.couleur.toUpperCase() === '#6C2BD9') memoire!.couleur = DEFAUT.couleur
      if (memoire!.sombre.toUpperCase() === '#0A102F') memoire!.sombre = DEFAUT.sombre
      setContenu(memoire!)
      setEtat('pret')
    })
  }, [])
  return { contenu, etat }
}

export function EditeurContenu() {
  const { contenu, etat } = useContenu()
  const [message, setMessage] = useState('')
  const [images, setImages] = useState<Partial<Record<'logo' | 'banniere', string>>>({})
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setMessage('Enregistrement…')
    const valeurs: Record<string, string> = {}
    for (const cle of Object.keys(CHAMPS)) valeurs[cle] = String(f.get(cle) ?? '').trim()
    const nouvelles: string[] = [], anciennes: string[] = []
    try {
      for (const cle of IMAGES) {
        const fichier = f.get(`fichier-${cle}`)
        const actuelle = images[cle] ?? contenu[cle]
        valeurs[cle] = f.get(`retirer-${cle}`) ? '' : actuelle
        if (fichier instanceof File && fichier.size) {
          const [chemin] = await envoyerPhotos([fichier])
          nouvelles.push(chemin)
          valeurs[cle] = chemin
        }
        if (actuelle && actuelle !== valeurs[cle]) anciennes.push(actuelle)
      }
    } catch {
      await supprimerPhotos(nouvelles)
      return setMessage('Image refusée. Choisissez une image JPG ou PNG.')
    }
    const { error } = await supabase.from('contenu').upsert(Object.entries(valeurs).map(([cle, valeur]) => ({ cle, valeur })))
    await supprimerPhotos(error ? nouvelles : anciennes)
    if (!error) memoire = { ...contenu, ...valeurs }
    if (!error) setImages({ logo: valeurs.logo, banniere: valeurs.banniere })
    setMessage(error ? 'Enregistrement refusé. Reconnectez-vous puis réessayez.' : 'Enregistré ✓ Actualisez la boutique pour voir le résultat.')
  }
  if (etat === 'attente') return <p>Chargement des textes…</p>
  if (etat === 'absent') return <p role="alert">Textes non modifiables pour le moment : exécutez supabase/contenu.sql dans Supabase, puis actualisez.</p>
  return (
    <form onSubmit={enregistrer} className="grid gap-3">
      <h2 className="text-xl font-extrabold">Textes de la boutique</h2>
      {LEGAUX.some(k => !contenu[k as keyof Contenu]) && <p className="text-amber-700">Informations légales vides : {LEGAUX.filter(k => !contenu[k as keyof Contenu]).map(k => CHAMPS[k as keyof Contenu][0].split(' :')[0]).join(', ')}.</p>}
      {GROUPES.map(([groupe, cles]) => (
        <details key={groupe} className="rounded-lg border border-slate-200 p-3">
          <summary className="cursor-pointer font-bold">{groupe}</summary>
          <div className="mt-2 grid gap-3">{(cles as (keyof Contenu)[]).map(cle => <label key={cle}>{CHAMPS[cle][0]}{LONGS.includes(cle)
            ? <textarea name={cle} rows={4} maxLength={3000} defaultValue={contenu[cle]} className="block w-full" />
            : CHAMPS[cle][1].length > 60
            ? <textarea name={cle} rows={3} maxLength={500} defaultValue={contenu[cle]} className="block w-full" />
            : <input name={cle} maxLength={500} defaultValue={contenu[cle]} className="block w-full" />}</label>)}</div>
        </details>
      ))}
      {IMAGES.map(cle => {
        const actuelle = images[cle] ?? contenu[cle]
        return (
          <div key={`${cle}-${actuelle}`}>
            <label>{CHAMPS[cle][0]}<input type="file" name={`fichier-${cle}`} accept="image/jpeg,image/png,image/webp" className="block" /></label>
            {actuelle && <><img src={urlPhoto(actuelle)} alt="" className="my-1 h-16" /><label className="flex gap-2"><input type="checkbox" name={`retirer-${cle}`} />Revenir à l’image d’origine</label></>}
          </div>
        )
      })}
      {COULEURS.map(cle => <label key={cle} className="flex items-center gap-3"><input type="color" name={cle} defaultValue={contenu[cle]} />{CHAMPS[cle][0]}</label>)}
      <button className="rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white">Enregistrer les paramètres</button><button type="reset" className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700">Annuler</button>
      <p role="status">{message}</p>
    </form>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'
import { envoyerPhotos, supprimerPhotos, urlPhoto } from './photos'

const CHAMPS = { nom: ['Nom de la boutique', 'Siminko Market'], annonce: ['Annonce en haut du site (vide = aucune)', ''], titre: ['Grand titre de l’accueil', 'Des articles AliExpress et Alibaba, à payer en Mobile Money'], texte: ['Texte sous le titre', 'Choisissez, payez depuis votre téléphone, nous commandons pour vous.'], bouton: ['Bouton de l’accueil', 'Voir les produits'], pied: ['Texte du pied de page', 'Siminko Market, version de démonstration'], logo: ['Logo', ''], banniere: ['Image de la bannière', ''], couleur: ['Couleur principale', '#6c2bd9'], sombre: ['Couleur sombre', '#0a102f'] }
const IMAGES = ['logo', 'banniere'] as const
const COULEURS = ['couleur', 'sombre'] as const
type Contenu = Record<keyof typeof CHAMPS, string>
const DEFAUT = Object.fromEntries(Object.entries(CHAMPS).map(([k, v]) => [k, v[1]])) as Contenu

// Sans la table (contenu.sql non exécuté), la boutique garde ses textes d’origine.
export function useContenu() {
  const [contenu, setContenu] = useState(DEFAUT)
  const [etat, setEtat] = useState<'attente' | 'pret' | 'absent'>('attente')
  useEffect(() => {
    void supabase.from('contenu').select('*').then(({ data, error }) => {
      if (error) return setEtat('absent')
      setContenu({ ...DEFAUT, ...Object.fromEntries(data.map(l => [l.cle, l.valeur])) })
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
    if (!error) setImages({ logo: valeurs.logo, banniere: valeurs.banniere })
    setMessage(error ? 'Enregistrement refusé. Reconnectez-vous puis réessayez.' : 'Enregistré ✓ Actualisez la boutique pour voir le résultat.')
  }
  if (etat === 'attente') return <p>Chargement des textes…</p>
  if (etat === 'absent') return <p role="alert">Textes non modifiables pour le moment : exécutez supabase/contenu.sql dans Supabase, puis actualisez.</p>
  return (
    <form onSubmit={enregistrer} className="grid gap-3">
      <h2 className="text-xl font-extrabold">Textes de la boutique</h2>
      {Object.entries(CHAMPS).filter(([cle]) => ![...IMAGES, ...COULEURS].some(c => c === cle)).map(([cle, [label]]) => <label key={cle}>{label}<input name={cle} maxLength={500} defaultValue={contenu[cle as keyof Contenu]} className="block w-full" /></label>)}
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
      <button className="rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white">Enregistrer les paramètres</button>
      <p role="status">{message}</p>
    </form>
  )
}

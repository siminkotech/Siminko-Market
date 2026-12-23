import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

const CHAMPS = { nom: ['Nom de la boutique', 'Siminko Market'], annonce: ['Annonce en haut du site (vide = aucune)', ''], titre: ['Grand titre de l’accueil', 'Des articles AliExpress et Alibaba, à payer en Mobile Money'], texte: ['Texte sous le titre', 'Choisissez, payez depuis votre téléphone, nous commandons pour vous.'], bouton: ['Bouton de l’accueil', 'Voir les produits'], pied: ['Texte du pied de page', 'Siminko Market, version de démonstration'] }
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
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setMessage('Enregistrement…')
    const { error } = await supabase.from('contenu').upsert(Object.keys(CHAMPS).map(cle => ({ cle, valeur: String(f.get(cle)).trim() })))
    setMessage(error ? 'Enregistrement refusé. Reconnectez-vous puis réessayez.' : 'Enregistré ✓ Actualisez la boutique pour voir le résultat.')
  }
  if (etat === 'attente') return <p>Chargement des textes…</p>
  if (etat === 'absent') return <p role="alert">Textes non modifiables pour le moment : exécutez supabase/contenu.sql dans Supabase, puis actualisez.</p>
  return (
    <form onSubmit={enregistrer} className="grid gap-3">
      <h2 className="text-xl font-extrabold">Textes de la boutique</h2>
      {Object.entries(CHAMPS).map(([cle, [label]]) => <label key={cle}>{label}<input name={cle} maxLength={500} defaultValue={contenu[cle as keyof Contenu]} className="block w-full" /></label>)}
      <button className="rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white">Enregistrer les textes</button>
      <p role="status">{message}</p>
    </form>
  )
}

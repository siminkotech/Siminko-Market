import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import Champ, { etapeValide } from './Champ'
import { supabase } from './supabase'

export default function NouveauMotDePasse({ fini }: { fini: (message: string) => void }) {
  const [erreur, setErreur] = useState('')
  const [occupe, setOccupe] = useState(false)
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!etapeValide(e.currentTarget, 0)) return
    const f = new FormData(e.currentTarget)
    const password = String(f.get('mdp'))
    if (password !== String(f.get('confirmation'))) return setErreur('Les deux mots de passe sont différents.')
    setOccupe(true)
    setErreur('')
    const { error } = await supabase.auth.updateUser({ password })
    setOccupe(false)
    if (error) return setErreur('Modification refusée. Choisissez un mot de passe différent de l’ancien, ou redemandez un lien.')
    fini('Votre mot de passe est modifié.')
  }
  return (
    <div className="carte entree mx-auto max-w-md">
      <h1 className="mb-1 text-3xl font-extrabold">Nouveau mot de passe</h1>
      <p className="mb-5 text-gris">Choisissez un mot de passe d’au moins 8 caractères.</p>
      <form onSubmit={enregistrer} noValidate>
        <div data-etape="0" className="space-y-4">
          <Champ label="Nouveau mot de passe" icone={Lock} name="mdp" type="password" required minLength={8} autoComplete="new-password" force />
          <Champ label="Confirmer le mot de passe" icone={Lock} name="confirmation" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <p role="alert" className="mt-3 text-erreur">{erreur}</p>
        <button disabled={occupe} aria-busy={occupe} className="btn btn-plein mt-2 w-full">Enregistrer le mot de passe</button>
        <button type="button" className="mt-2 min-h-11 w-full text-indigo underline" onClick={() => fini('')}>Plus tard</button>
      </form>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const marques = [['google', 'Google'], ['apple', 'Apple']] as const

export default function ConnexionSociale() {
  const [actifs, setActifs] = useState<Record<string, boolean>>({})
  const [erreur, setErreur] = useState('')
  useEffect(() => {
    // Un bouton n'apparaît que si le fournisseur est activé dans Supabase.
    void fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } })
      .then(r => r.json()).then(d => setActifs(d.external ?? {})).catch(() => {})
  }, [])
  const liste = marques.filter(([cle]) => actifs[cle])
  if (!liste.length) return null
  async function entrer(provider: 'google' | 'apple') {
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: `${location.origin}/compte` } })
    if (error) setErreur('Connexion impossible pour le moment.')
  }
  return (
    <div className="grid gap-2">
      {liste.map(([cle, nom]) => <button key={cle} type="button" onClick={() => void entrer(cle)} className={`btn border ${cle === 'apple' ? 'border-black bg-black text-white' : 'border-ink/20 bg-white text-ink'}`}>Continuer avec {nom}</button>)}
      <p role="status">{erreur}</p>
      <p className="flex items-center gap-3 text-sm text-gris before:h-px before:flex-1 before:bg-ink/10 after:h-px after:flex-1 after:bg-ink/10">ou avec votre e-mail</p>
    </div>
  )
}

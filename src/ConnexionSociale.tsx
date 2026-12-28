import { useEffect, useState, type ReactNode } from 'react'
import type { Provider } from '@supabase/supabase-js'
import { supabase, memoriser } from './supabase'

// Pour ajouter un fournisseur (github, facebook, linkedin_oidc…) : une entrée ici, puis l’activer dans Supabase.
const svg = (contenu: ReactNode) => <svg aria-hidden viewBox="0 0 24 24" width="20" height="20">{contenu}</svg>
const FOURNISSEURS: { cle: Provider; nom: string; logo: ReactNode; scopes?: string }[] = [
  { cle: 'google', nom: 'Google', logo: svg(<><path fill="#4285F4" d="M22.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-7.9z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" /><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7H2.1a11 11 0 0 0 0 9.9z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.1 7l3.7 2.8C6.700 7.3 9.100 5.4 12 5.4z" /></>) },
  { cle: 'apple', nom: 'Apple', logo: svg(<path fill="currentColor" d="M17.1 12.5c0-2.4 2-3.600 2.100-3.700-1.100-1.700-2.900-1.900-3.500-1.900-1.500-.2-2.900.9-3.600.9s-1.900-.9-3.100-.8c-1.600 0-3.100.9-3.900 2.400-1.700 2.900-.4 7.200 1.2 9.500.8 1.100 1.700 2.400 3 2.400 1.200-.1 1.600-.8 3.100-.8s1.800.8 3.1.7c1.3 0 2.100-1.200 2.900-2.300.9-1.300 1.300-2.600 1.300-2.700-.1 0-2.600-1-2.600-3.700zM14.700 5.4c.7-.8 1.1-1.900 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.9-1 2.9 1.1.1 2.1-.5 2.8-1.3z" />) },
  { cle: 'azure', nom: 'Microsoft', scopes: 'email', logo: svg(<><path fill="#F25022" d="M2 2h9.5v9.5H2z" /><path fill="#7FBA00" d="M12.500 2H22v9.500h-9.500z" /><path fill="#00A4EF" d="M2 12.500h9.500V22H2z" /><path fill="#FFB900" d="M12.500 12.500H22V22h-9.500z" /></>) },
]

export default function ConnexionSociale() {
  const [actifs, setActifs] = useState<Record<string, boolean>>({})
  const [erreur, setErreur] = useState('')
  const [enCours, setEnCours] = useState('')
  useEffect(() => {
    // Un bouton n'apparaît que si le fournisseur est activé dans Supabase.
    void fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } })
      .then(r => r.json()).then(d => setActifs(d.external ?? {})).catch(() => {})
    // Retour arrière depuis la page du fournisseur : on relance les boutons.
    const revenir = () => setEnCours('')
    window.addEventListener('pageshow', revenir)
    return () => window.removeEventListener('pageshow', revenir)
  }, [])
  const liste = FOURNISSEURS.filter(f => actifs[f.cle])
  if (!liste.length) return null
  async function entrer(provider: Provider, scopes?: string) {
    setErreur('')
    setEnCours(provider)
    memoriser(true)
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: `${location.origin}/compte`, scopes } })
    if (error) { setErreur('Connexion impossible pour le moment.'); setEnCours('') }
  }
  return (
    <div className="grid gap-2">
      {liste.map(f => <button key={f.cle} type="button" disabled={!!enCours} aria-busy={enCours === f.cle} onClick={() => void entrer(f.cle, f.scopes)} className={`btn border ${f.cle === 'apple' ? 'border-black bg-black text-white' : 'border-ink/20 bg-white text-ink'}`}>{f.logo}Continuer avec {f.nom}</button>)}
      <p role="alert" className="text-sm text-erreur">{erreur}</p>
      <p className="flex items-center gap-3 text-sm text-gris before:h-px before:flex-1 before:bg-ink/10 after:h-px after:flex-1 after:bg-ink/10">ou continuer avec votre e-mail</p>
    </div>
  )
}

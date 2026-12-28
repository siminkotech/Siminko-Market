import { createClient } from '@supabase/supabase-js'
import { fetchNotifie } from './notification'
import { useCallback, useEffect, useState } from 'react'
import type { Produit } from './data'

// « Se souvenir de moi » décoché : la session reste dans l’onglet et disparaît à sa fermeture.
const COURTE = 'siminko-session-courte'
export function memoriser(oui: boolean) {
  try { if (oui) localStorage.removeItem(COURTE); else localStorage.setItem(COURTE, '1') } catch { /* stockage indisponible */ }
}
const stockage = {
  getItem: (cle: string) => sessionStorage.getItem(cle) ?? localStorage.getItem(cle),
  setItem: (cle: string, valeur: string) => {
    // La clé PKCE doit rester lisible depuis le lien reçu par e-mail.
    const courte = !cle.endsWith('code-verifier') && localStorage.getItem(COURTE) !== null
    ;(courte ? sessionStorage : localStorage).setItem(cle, valeur)
    ;(courte ? localStorage : sessionStorage).removeItem(cle)
  },
  removeItem: (cle: string) => { sessionStorage.removeItem(cle); localStorage.removeItem(cle) },
}

// Lien « mot de passe oublié » : on le mémorise ici, avant le chargement de la page Compte.
const RECUP = 'siminko-recuperation'
export const lienInvalide = /[#&?]error(_code)?=/.test(location.hash)
export const recuperationEnCours = () => { try { return sessionStorage.getItem(RECUP) !== null } catch { return false } }
export const finRecuperation = () => { try { sessionStorage.removeItem(RECUP) } catch { /* stockage indisponible */ } }

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { global: { fetch: fetchNotifie }, auth: { storage: stockage } },
)

supabase.auth.onAuthStateChange(evenement => {
  try {
    if (evenement === 'PASSWORD_RECOVERY') sessionStorage.setItem(RECUP, '1')
    if (evenement === 'SIGNED_OUT') sessionStorage.removeItem(RECUP)
  } catch { /* stockage indisponible */ }
})

let memoire: Produit[] | null = null

export function useProduits() {
  const [produits, setProduits] = useState<Produit[]>(memoire ?? [])
  const [etat, setEtat] = useState(memoire ? '' : 'Chargement des produits…')
  const recharger = useCallback(async () => {
    const { data, error } = await supabase.from('produits').select('*').order('id')
    if (error) return setEtat('Impossible de charger les produits. Actualisez la page.')
    memoire = data.filter(p => !p.archive).map(p => ({ ...p, ancienPrix: p.ancien_prix ?? undefined, prixGnf: p.prix_gnf ?? undefined }))
    setProduits(memoire!)
    setEtat('')
  }, [])
  useEffect(() => { void recharger() }, [recharger])
  return { produits, etat, recharger }
}

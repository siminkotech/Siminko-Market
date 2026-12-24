import { createClient } from '@supabase/supabase-js'
import { fetchNotifie } from './notification'
import { useCallback, useEffect, useState } from 'react'
import type { Produit } from './data'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { global: { fetch: fetchNotifie } },
)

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

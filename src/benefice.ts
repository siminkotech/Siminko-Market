import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Vente = { commande_id: number; produit_id: number; taille: string; couleur: string; quantite: number; client: string; creee_le: string; recette_gnf: number | null; cout_gnf: number | null; complet: boolean }

// Le seul calcul du bénéfice : tableau de bord et ventes l'utilisent tous les deux.
export function bilan(lignes: Vente[]) {
  let benefice = 0, incomplets = 0
  for (const l of lignes) {
    if (l.complet) benefice += l.recette_gnf! - l.cout_gnf!
    else incomplets++
  }
  return { benefice, incomplets }
}

export function useVentes() {
  const [liste, setListe] = useState<Vente[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const charger = useCallback(async () => {
    const tout: Vente[] = []
    for (let i = 0; ; i += 1000) {
      const { data, error } = await supabase.rpc('lignes_vendues').range(i, i + 999)
      if (error) return setErreur(true)
      tout.push(...(data as Vente[]))
      if (data.length < 1000) break
    }
    setErreur(false)
    setListe(tout)
  }, [])
  useEffect(() => { void charger() }, [charger])
  return { liste, erreur, charger }
}

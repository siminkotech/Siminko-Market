import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Source = { produit_id: number; fournisseur: 'aliexpress' | 'alibaba' | 'autre'; lien: string; contact: string; achat_usd: number; taux: number; frais_gnf: number; fournisseur_id?: number | null; douane_gnf?: number | null; taxes_gnf?: number | null; livraison_gnf?: number | null }
export const FOURNISSEURS = { aliexpress: 'AliExpress', alibaba: 'Alibaba', autre: 'Autre' }

type Couts = Pick<Source, 'achat_usd' | 'taux' | 'frais_gnf' | 'douane_gnf' | 'taxes_gnf' | 'livraison_gnf'>
export const cout = (s: Couts) => Math.round(s.achat_usd * s.taux) + s.frais_gnf + (s.douane_gnf ?? 0) + (s.taxes_gnf ?? 0) + (s.livraison_gnf ?? 0)
// Même règle que la base (correctif-11) : un champ vide manque, 0 est une valeur.
export const complet = (s: Couts) => s.achat_usd > 0 && s.taux > 0 && s.douane_gnf != null && s.taxes_gnf != null && s.livraison_gnf != null

export function detecter(lien: string): Source['fournisseur'] {
  try {
    const hote = new URL(lien).hostname
    if (/(^|\.)aliexpress\./.test(hote)) return 'aliexpress'
    if (/(^|\.)alibaba\./.test(hote)) return 'alibaba'
  } catch { /* lien incomplet */ }
  return 'autre'
}

// null tant que la liste n'est pas chargée : on ne doit alors rien écraser.
export function useSources() {
  const [sources, setSources] = useState<Record<number, Source> | null>(null)
  const [erreur, setErreur] = useState('')
  const recharger = useCallback(async () => {
    const { data, error } = await supabase.from('sources').select('*')
    if (error) return setErreur('Fournisseurs indisponibles : exécutez supabase/articles.sql dans Supabase.')
    setErreur('')
    setSources(Object.fromEntries((data as Source[]).map(s => [s.produit_id, s])))
  }, [])
  useEffect(() => { void recharger() }, [recharger])
  return { sources, erreur, recharger }
}

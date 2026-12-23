import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export type Source = { produit_id: number; fournisseur: 'aliexpress' | 'alibaba' | 'autre'; lien: string; contact: string; achat_usd: number; taux: number; frais_gnf: number; fournisseur_id?: number | null }
export const FOURNISSEURS = { aliexpress: 'AliExpress', alibaba: 'Alibaba', autre: 'Autre' }

export const cout = (s: { achat_usd: number; taux: number; frais_gnf: number }) => Math.round(s.achat_usd * s.taux) + s.frais_gnf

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

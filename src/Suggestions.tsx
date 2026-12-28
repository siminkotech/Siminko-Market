import { categories } from './data'
import { useProduits } from './supabase'

const CLE = 'recherches'
const historique = (): string[] => { try { return JSON.parse(localStorage.getItem(CLE) ?? '[]') as string[] } catch { return [] } }
export function retenir(q: string) {
  const t = q.trim()
  if (!t) return
  try { localStorage.setItem(CLE, JSON.stringify([t, ...historique().filter(x => x !== t)].slice(0, 5))) } catch { /* stockage indisponible */ }
}

// Autocomplétion du navigateur : historique, catégories, puis produits.
export default function Suggestions() {
  const { produits } = useProduits()
  const liste = [...new Set([...historique(), ...categories.map(c => c.nom), ...produits.map(p => p.nom)])]
  return <datalist id="suggestions">{liste.map(x => <option key={x} value={x} />)}</datalist>
}

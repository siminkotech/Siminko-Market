import { isValidElement, useState, type ReactNode } from 'react'

// Texte visible d’une cellule, pour chercher et trier.
function texte(n: ReactNode): string {
  if (typeof n === 'string' || typeof n === 'number') return String(n)
  if (Array.isArray(n)) return n.map(texte).join(' ')
  return isValidElement<{ children?: ReactNode }>(n) ? texte(n.props.children) : ''
}
const cle = (t: string) => t.replace(/(\d)\s+(?=\d)/g, '$1').replace(/(\d{2})\/(\d{2})\/(\d{4})/g, '$3-$2-$1')
const PAR_PAGE = 10

function Tableau({ titres, lignes }: { titres: string[]; lignes: ReactNode[][] }) {
  const [q, setQ] = useState('')
  const [tri, setTri] = useState<{ col: number; sens: 1 | -1 } | null>(null)
  const [page, setPage] = useState(0)
  // L’index d’origine sert de clé : une ligne garde son état quand elle change de place.
  let liste = lignes.map((l, i) => ({ l, i })).filter(x => x.l.map(texte).join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  if (tri) liste = liste.sort((a, b) => tri.sens * cle(texte(a.l[tri.col])).localeCompare(cle(texte(b.l[tri.col])), 'fr', { numeric: true }))
  const pages = Math.max(1, Math.ceil(liste.length / PAR_PAGE))
  const n = Math.min(page, pages - 1)
  return (
    <div>
      <input type="search" aria-label="Filtrer le tableau" placeholder="Filtrer…" value={q} onChange={e => { setQ(e.target.value); setPage(0) }} className="mb-2" />
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr>{titres.map((t, j) => <th key={j} className="p-2" aria-sort={tri?.col === j ? (tri.sens === 1 ? 'ascending' : 'descending') : undefined}><button type="button" className="font-bold" onClick={() => setTri({ col: j, sens: tri?.col === j && tri.sens === 1 ? -1 : 1 })}>{t}{tri?.col === j ? (tri.sens === 1 ? ' ▲' : ' ▼') : ''}</button></th>)}</tr></thead>
          <tbody>{liste.slice(n * PAR_PAGE, (n + 1) * PAR_PAGE).map(({ l, i }) => <tr key={i} className="border-t border-[#E8E7F3]">{l.map((c, j) => <td key={j} className="p-2 align-top">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="mt-2 flex items-center justify-end gap-3">
        <span>{liste.length} ligne(s), page {n + 1} sur {pages}</span>
        <button type="button" disabled={n === 0} onClick={() => setPage(n - 1)} className="disabled:opacity-40">Précédent</button>
        <button type="button" disabled={n >= pages - 1} onClick={() => setPage(n + 1)} className="disabled:opacity-40">Suivant</button>
      </div>
    </div>
  )
}

export default function Liste(props: { titres: string[]; lignes: ReactNode[][] }) {
  return props.lignes.length ? <Tableau key={props.titres.join('|')} {...props} /> : <p>Aucune donnée pour le moment.</p>
}

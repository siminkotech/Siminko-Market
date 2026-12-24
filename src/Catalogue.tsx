import { Link, useParams, useSearchParams } from 'react-router-dom'
import { categories } from './data'
import Grille from './Grille'
import { useBoutique } from './pays'

const normaliser = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const rayonStyle = (actif: boolean) => `${puce(actif)} md:rounded-lg md:text-left`
const champ = 'w-full min-w-0 rounded-lg border border-ink/20 bg-white px-3 py-2'
const puce = (actif: boolean) => `shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${actif ? 'border-indigo bg-indigo text-white' : 'border-ink/15 bg-white'}`
const PAR_PAGE = 20

export default function Catalogue() {
  const [params, setParams] = useSearchParams()
  const { produits, etat } = useBoutique()
  const q = params.get('q') ?? ''
  const { slug } = useParams()
  const cat = slug ?? params.get('cat') ?? ''
  const tri = params.get('tri') ?? ''
  const dispo = params.get('dispo') === '1'
  const taille = params.get('taille') ?? ''
  const changer = (cle: string, valeur: string) =>
    setParams(avant => {
      const p = new URLSearchParams(avant)
      if (valeur) p.set(cle, valeur)
      else p.delete(cle)
      p.delete('page')
      return p
    }, { replace: true })

  const liste = produits.filter(p =>
    normaliser(p.nom).includes(normaliser(q.trim())) &&
    (!cat || p.categorie === cat) &&
    (!taille || !!p.tailles?.includes(taille)) &&
    (!dispo || !p.rupture))
  if (!tri) liste.sort((a, b) => a.categorie.localeCompare(b.categorie) || a.id - b.id)
  if (tri) liste.sort((a, b) => Number(!a.prix) - Number(!b.prix) || (tri === 'asc' ? a.prix - b.prix : b.prix - a.prix))

  const pages = Math.max(1, Math.ceil(liste.length / PAR_PAGE))
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1))
  const rayon = produits.filter(p => !cat || p.categorie === cat)
  const tailles = [...new Set(rayon.flatMap(p => p.tailles ?? []))]
  // Seuls les rayons qui ont des articles (et celui ouvert).
  const rayons = categories.map(c => ({ ...c, nb: produits.filter(p => p.categorie === c.slug).length })).filter(c => c.nb || c.slug === cat)
  const lienPage = (n: number) => { const p = new URLSearchParams(params); p.set('page', String(n)); return `?${p}` }

  return (
    <>
      <h1 className="mb-3 text-2xl font-extrabold md:text-3xl">{categories.find(c => c.slug === cat)?.nom ?? 'Boutique'}</h1>
      <div className="md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:items-start md:gap-5">
      <aside aria-label="Filtres" className="md:sticky md:top-40 md:max-h-[calc(100dvh-11rem)] md:overflow-y-auto md:p-1">
      <nav aria-label="Catégories" className="defile mb-3 flex gap-2 overflow-x-auto whitespace-nowrap pb-1 md:flex-col md:overflow-visible">
        <Link to="/catalogue" className={rayonStyle(!cat)}>Tout ({produits.length})</Link>
        {rayons.map(c => <Link key={c.slug} to={`/categorie/${c.slug}`} className={rayonStyle(c.slug === cat)}>{c.icone} {c.nom} ({c.nb})</Link>)}
      </nav>
      <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-1">
        <input type="search" aria-label="Rechercher un produit" placeholder="Rechercher un produit"
          className={`${champ} col-span-2 md:col-span-1`} value={q} onChange={e => changer('q', e.target.value)} />
        <select aria-label="Trier" className={champ} value={tri} onChange={e => changer('tri', e.target.value)}>
          <option value="">Ordre par défaut</option>
          <option value="asc">Prix croissant</option>
          <option value="desc">Prix décroissant</option>
        </select>
        <label className="flex items-center gap-2 px-1 text-sm">
          <input type="checkbox" checked={dispo} onChange={e => changer('dispo', e.target.checked ? '1' : '')} />
          En stock seulement
        </label>
      </div>
      {tailles.length > 0 && <div role="group" aria-label="Filtrer par taille" className="defile mb-3 flex items-center gap-2 overflow-x-auto pb-1 md:flex-wrap">
        <span className="shrink-0 text-sm font-semibold md:w-full">Taille :</span>
        {tailles.map(t => <button key={t} aria-pressed={t === taille} onClick={() => changer('taille', t === taille ? '' : t)} className={puce(t === taille)}>{t}</button>)}
      </div>}
      </aside>
      <div className="min-w-0">
      <p role="status" className="mb-3 text-sm text-ink/70">{etat || `${liste.length} article${liste.length > 1 ? 's' : ''}`}</p>
      {etat ? null : liste.length ? <><Grille remplir liste={liste.slice((page - 1) * PAR_PAGE, page * PAR_PAGE)} />
        {pages > 1 && <nav aria-label="Pages" className="mt-5 flex flex-wrap justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(n => <Link key={n} to={lienPage(n)} aria-current={n === page ? 'page' : undefined} className={`min-w-11 rounded-full px-4 py-2 text-center font-semibold ${n === page ? 'bg-indigo text-white' : 'bg-white'}`}>{n}</Link>)}
        </nav>}</> :
        <p>Aucun produit trouvé. <button className="underline" onClick={() => setParams({})}>Effacer les filtres</button></p>}
      </div>
      </div>
    </>
  )
}

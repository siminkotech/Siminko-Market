import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { categories } from './data'
import Grille from './Grille'
import { useBoutique } from './pays'

const normaliser = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const champ = 'w-full rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Catalogue() {
  const [params, setParams] = useSearchParams()
  const { produits, etat } = useBoutique()
  const q = params.get('q') ?? ''
  const { slug } = useParams()
  const aller = useNavigate()
  const cat = slug ?? params.get('cat') ?? ''
  const tri = params.get('tri') ?? ''
  const dispo = params.get('dispo') === '1'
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
    (!dispo || !p.rupture))
  if (!tri) liste.sort((a, b) => a.categorie.localeCompare(b.categorie) || a.id - b.id)
  if (tri) liste.sort((a, b) => Number(!a.prix) - Number(!b.prix) || (tri === 'asc' ? a.prix - b.prix : b.prix - a.prix))

  const pages = Math.max(1, Math.ceil(liste.length / 10))
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1))
  const lienPage = (n: number) => { const p = new URLSearchParams(params); p.set('page', String(n)); return `?${p}` }

  return (
    <>
      <h1 className="mb-4 text-3xl font-extrabold">{categories.find(c => c.slug === cat)?.nom ?? 'Boutique'}</h1>
      <div className="md:grid md:grid-cols-[14rem_1fr] md:items-start md:gap-4">
      <nav aria-label="Catégories" className="mb-3 flex gap-2 overflow-x-auto whitespace-nowrap rounded-xl bg-white p-2 md:block">
        <Link to="/catalogue" className="block rounded-lg px-3 py-2 font-semibold">Toutes les catégories</Link>
        {categories.map(c => <Link key={c.slug} to={`/categorie/${c.slug}`} className={`block rounded-lg px-3 py-2 ${c.slug === cat ? 'bg-indigo text-white' : ''}`}>{c.icone} {c.nom}</Link>)}
      </nav>
      <div className="min-w-0">
      <div className="mb-4 grid gap-2 md:grid-cols-3">
        <input type="search" aria-label="Rechercher un produit" placeholder="Rechercher un produit"
          className={champ} value={q} onChange={e => changer('q', e.target.value)} />
        <select aria-label="Catégorie" className={champ} value={cat} onChange={e => aller(e.target.value ? `/categorie/${e.target.value}` : '/catalogue')}>
          <option value="">Toutes les catégories</option>
          {categories.map(c => <option key={c.slug} value={c.slug}>{c.nom}</option>)}
        </select>
        <select aria-label="Trier" className={champ} value={tri} onChange={e => changer('tri', e.target.value)}>
          <option value="">Ordre par défaut</option>
          <option value="asc">Prix croissant</option>
          <option value="desc">Prix décroissant</option>
        </select>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={dispo} onChange={e => changer('dispo', e.target.checked ? '1' : '')} />
          En stock seulement
        </label>
      </div>
      <p role="status" className="mb-3 text-sm">{etat || `${liste.length} produit${liste.length > 1 ? 's' : ''}`}</p>
      {etat ? null : liste.length ? <><Grille liste={liste.slice((page - 1) * 10, page * 10)} />
        {pages > 1 && <nav aria-label="Pages" className="mt-5 flex flex-wrap justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(n => <Link key={n} to={lienPage(n)} aria-current={n === page ? 'page' : undefined} className={`min-w-11 rounded-full px-4 py-2 text-center font-semibold ${n === page ? 'bg-indigo text-white' : 'bg-white'}`}>{n}</Link>)}
        </nav>}</> :
        <p>Aucun produit trouvé. <button className="underline" onClick={() => setParams({})}>Effacer les filtres</button></p>}
      </div>
      </div>
    </>
  )
}

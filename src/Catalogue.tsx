import { useSearchParams } from 'react-router-dom'
import { categories } from './data'
import Grille from './Grille'
import { useProduits } from './supabase'

const normaliser = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const champ = 'w-full rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Catalogue() {
  const [params, setParams] = useSearchParams()
  const { produits, etat } = useProduits()
  const q = params.get('q') ?? ''
  const cat = params.get('cat') ?? ''
  const tri = params.get('tri') ?? ''
  const dispo = params.get('dispo') === '1'
  const changer = (cle: string, valeur: string) =>
    setParams(avant => {
      const p = new URLSearchParams(avant)
      if (valeur) p.set(cle, valeur)
      else p.delete(cle)
      return p
    }, { replace: true })

  const liste = produits.filter(p =>
    normaliser(p.nom).includes(normaliser(q.trim())) &&
    (!cat || p.categorie === cat) &&
    (!dispo || !p.rupture))
  if (tri) liste.sort((a, b) => (tri === 'asc' ? a.prix - b.prix : b.prix - a.prix))

  return (
    <>
      <h1 className="mb-4 text-3xl font-extrabold">Catalogue</h1>
      <div className="mb-4 grid gap-2 md:grid-cols-3">
        <input type="search" aria-label="Rechercher un produit" placeholder="Rechercher un produit"
          className={champ} value={q} onChange={e => changer('q', e.target.value)} />
        <select aria-label="Catégorie" className={champ} value={cat} onChange={e => changer('cat', e.target.value)}>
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
      {etat ? null : liste.length ? <Grille liste={liste} /> :
        <p>Aucun produit trouvé. <button className="underline" onClick={() => setParams({})}>Effacer les filtres</button></p>}
    </>
  )
}

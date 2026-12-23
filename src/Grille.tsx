import { fcfa, categories, type Produit } from './data'
export default function Grille({ liste }: { liste: Produit[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {liste.map(p => (
        <li key={p.id} className="overflow-hidden rounded-lg bg-white">
          <div aria-hidden className="grid aspect-square place-items-center bg-indigo/5 text-5xl">
            {categories.find(c => c.slug === p.categorie)?.icone}
          </div>
          <div className="p-3">
            <h3 className="leading-snug">{p.nom}</h3>
            <p className="mt-1 font-semibold text-indigo">{fcfa(p.prix)}</p>
            {p.ancienPrix && <p className="text-sm text-ink/60 line-through">{fcfa(p.ancienPrix)}</p>}
            {p.rupture && <p className="text-sm font-semibold text-red-700">Rupture de stock</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}

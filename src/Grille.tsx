import { Link } from 'react-router-dom'
import { categories, type Produit } from './data'
import { urlPhoto } from './photos'
import { changerQuantite, usePanier } from './panierStore'
import { argent, PAYS, usePays } from './pays'
import { aDesOptions } from './variantes'
export default function Grille({ liste }: { liste: Produit[] }) {
  const panier = usePanier()
  const { devise } = PAYS[usePays()]
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
      {liste.map(p => (
        <li key={p.id} className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-indigo/15 bg-white shadow-sm">
          {!!p.remise && <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{p.remise}%</span>}
          <Link to={`/produit/${p.id}`} className="block">
            <div aria-hidden className="grid aspect-square place-items-center bg-indigo/5 text-5xl">
              {p.photos?.length
                ? <img src={urlPhoto(p.photos[0])} alt="" loading="lazy" className="h-full w-full object-cover" />
                : categories.find(c => c.slug === p.categorie)?.icone}
            </div>
            <h3 className="px-3 pt-3 leading-snug underline-offset-2 hover:underline">{p.nom}</h3>
          </Link>
          <div className="px-3 pb-3">
            <p className="mt-1 text-lg font-extrabold">{argent(p.prix, devise)}</p>
            {p.ancienPrix && <p className="text-sm text-ink/60 line-through">{argent(p.ancienPrix, devise)}</p>}
            {p.rupture && <p className="text-sm font-semibold text-red-700">Rupture de stock</p>}
            {!p.rupture && (aDesOptions(p)
              ? <Link to={`/produit/${p.id}`} className="mt-2 block w-full rounded-lg border border-indigo py-2 text-center text-sm font-semibold text-indigo">Choisir les options</Link>
              : <button className="mt-2 w-full rounded-lg bg-indigo py-2 text-sm font-semibold text-white" onClick={() => changerQuantite(String(p.id), (panier[p.id] ?? 0) + 1)}>{panier[p.id] ? `Dans le panier : ${panier[p.id]}` : 'Ajouter au panier'}</button>)}
          </div>
        </li>
      ))}
    </ul>
  )
}

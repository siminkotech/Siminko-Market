import { Link } from 'react-router-dom'
import { categories, type Produit } from './data'
import { urlPhoto } from './photos'
import { changerQuantite, usePanier } from './panierStore'
import { argent, PAYS, usePays } from './pays'
import { aDesOptions } from './variantes'
export default function Grille({ liste, centre }: { liste: Produit[]; centre?: boolean }) {
  const panier = usePanier()
  const { devise } = PAYS[usePays()]
  return (
    <ul className={`grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3 ${centre ? 'mx-auto max-w-5xl' : 'xl:grid-cols-5'}`}>
      {liste.map(p => (
        <li key={p.id} className="relative flex flex-col overflow-hidden rounded-xl border-2 border-indigo/25 bg-white shadow-sm">
          {!!p.remise && <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{p.remise}%</span>}
          <Link to={`/produit/${p.id}`} className="block">
            <div aria-hidden className="grid aspect-square place-items-center border-b border-indigo/15 bg-indigo/5 p-2 text-5xl">
              {p.photos?.length
                ? <img src={urlPhoto(p.photos[0])} alt="" loading="lazy" decoding="async" className="h-full w-full rounded-lg object-contain" />
                : categories.find(c => c.slug === p.categorie)?.icone}
            </div>
            <h3 className="line-clamp-2 px-2 pt-2 text-sm font-bold leading-snug underline-offset-2 hover:underline md:px-3 md:text-base">{p.nom}</h3>
          </Link>
          <div className="flex flex-1 flex-col gap-1 px-2 pb-2 pt-1 md:px-3 md:pb-3">
            {p.description && <p className="line-clamp-2 text-xs text-ink/70 md:text-sm">{p.description}</p>}
            {!!p.tailles?.length && <p className="text-xs"><span className="font-semibold">Tailles :</span> {p.tailles.join(', ')}</p>}
            {!!p.couleurs?.length && <p className="text-xs"><span className="font-semibold">Couleur :</span> {p.couleurs.join(', ')}</p>}
            <div className="mt-auto pt-1">
              <p className="text-base font-extrabold md:text-lg">{p.prix ? argent(p.prix, devise) : 'Prix bientôt disponible'}</p>
              {p.ancienPrix && <p className="text-sm text-ink/60 line-through">{argent(p.ancienPrix, devise)}</p>}
              {p.rupture
                ? <button disabled className="mt-2 w-full rounded-lg bg-indigo py-2 text-sm font-semibold text-white opacity-50">{p.prix ? 'Rupture de stock' : 'Ajouter au panier'}</button>
                : aDesOptions(p)
                  ? <Link to={`/produit/${p.id}`} className="mt-2 block w-full rounded-lg bg-indigo py-2 text-center text-sm font-semibold text-white">Ajouter au panier</Link>
                  : <button className="mt-2 w-full rounded-lg bg-indigo py-2 text-sm font-semibold text-white" onClick={() => changerQuantite(String(p.id), (panier[p.id] ?? 0) + 1)}>{panier[p.id] ? `Dans le panier : ${panier[p.id]}` : 'Ajouter au panier'}</button>}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

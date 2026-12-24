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
    <ul className={`grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2 md:grid-cols-[repeat(auto-fill,minmax(11rem,13rem))] md:gap-3 ${centre ? 'md:justify-center' : ''}`}>
      {liste.map(p => {
        const bouton = 'mt-2 block w-full rounded-lg bg-indigo py-2 text-center text-xs font-semibold text-white md:text-sm'
        return (
          <li key={p.id} className="relative flex flex-col overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm transition-shadow hover:shadow-md">
            {!!p.remise && <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{p.remise}%</span>}
            <Link to={`/produit/${p.id}`} className="block">
              <div aria-hidden className="grid aspect-square place-items-center bg-indigo/5 text-5xl">
                {p.photos?.length
                  ? <img src={urlPhoto(p.photos[0])} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain p-1" />
                  : categories.find(c => c.slug === p.categorie)?.icone}
              </div>
              <h3 className="line-clamp-2 min-h-[2.75em] px-2 pt-2 leading-snug text-sm font-semibold hover:underline" title={p.nom}>{p.nom}</h3>
            </Link>
            <div className="mt-auto px-2 pb-2">
              <p className="text-sm font-extrabold md:text-base">{p.prix ? argent(p.prix, devise) : 'Prix bientôt'}
                {p.ancienPrix && <span className="ml-2 text-xs font-normal text-ink/60 line-through">{argent(p.ancienPrix, devise)}</span>}</p>
              {p.rupture
                ? <Link to={`/produit/${p.id}`} className="mt-2 block w-full rounded-lg border border-ink/20 py-2 text-center text-xs font-semibold text-ink/70 md:text-sm">Voir l’article</Link>
                : aDesOptions(p)
                  ? <Link to={`/produit/${p.id}`} className={bouton}>{p.tailles?.length ? 'Choisir la taille' : 'Choisir'}</Link>
                  : <button className={bouton} onClick={() => changerQuantite(String(p.id), (panier[p.id] ?? 0) + 1)}>{panier[p.id] ? `Au panier : ${panier[p.id]}` : 'Ajouter'}</button>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

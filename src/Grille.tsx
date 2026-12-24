import { Link } from 'react-router-dom'
import { categories, type Produit } from './data'
import { urlPhoto } from './photos'
export default function Grille({ liste, centre }: { liste: Produit[]; centre?: boolean }) {
  return (
    <ul className={`grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2 md:grid-cols-[repeat(auto-fill,minmax(11rem,13rem))] md:gap-3 ${centre ? 'md:justify-center' : ''}`}>
      {liste.map(p => (
        <li key={p.id} className="relative flex flex-col overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm transition-shadow hover:shadow-md">
          {!!p.remise && <span className="absolute left-2 top-2 z-10 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{p.remise}%</span>}
          {/* Cadre de taille fixe : la photo le remplit, quelle que soit sa forme. */}
          <Link to={`/produit/${p.id}`} tabIndex={-1} aria-hidden className="relative block aspect-[3/4] overflow-hidden bg-indigo/5">
            {p.photos?.length
              ? <img src={urlPhoto(p.photos[0])} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              : <span className="absolute inset-0 grid place-items-center text-5xl">{categories.find(c => c.slug === p.categorie)?.icone}</span>}
          </Link>
          <div className="flex flex-1 flex-col gap-2 p-2">
            <h3 className="line-clamp-2 h-[2.75em] text-sm font-semibold leading-snug" title={p.nom}>{p.nom}</h3>
            <Link to={`/produit/${p.id}`} aria-label={`Acheter ${p.nom}`} className="mt-auto block rounded-lg bg-indigo py-2 text-center text-sm font-semibold text-white">Acheter</Link>
          </div>
        </li>
      ))}
    </ul>
  )
}

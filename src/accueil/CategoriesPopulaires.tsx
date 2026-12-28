import { Link } from 'react-router-dom'
import { categories, type Produit } from '../data'
import { urlPhoto } from '../photos'
import Titre from './Titre'

// Une catégorie encore vide mène à la demande de prix.
export default function CategoriesPopulaires({ produits }: { produits: Produit[] }) {
  return (
    <section aria-label="Catégories populaires">
      <Titre lien="/catalogue">Catégories populaires</Titre>
      <ul className="defile flex snap-x gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible lg:grid-cols-6">
        {categories.map(c => {
          const p = produits.find(x => x.categorie === c.slug && x.photos?.length)
          return (
            <li key={c.slug} className="w-20 shrink-0 snap-start sm:w-auto">
              <Link to={produits.some(x => x.categorie === c.slug) ? `/categorie/${c.slug}` : '/demande'} className="group flex h-full flex-col items-center gap-1 rounded-2xl bg-white p-2 text-center text-xs sm:gap-2 sm:p-3 sm:text-sm font-semibold shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                {p ? <img src={urlPhoto(p.photos![0])} alt="" loading="lazy" decoding="async" className="h-12 w-12 sm:h-16 sm:w-16 object-contain transition group-hover:scale-110" />
                  : <span aria-hidden className="grid h-12 w-12 place-items-center text-3xl sm:h-16 sm:w-16 sm:text-4xl transition group-hover:scale-110">{c.icone}</span>}
                {c.nom}
                <span className="text-xs font-normal text-gris">{(n => n ? `${n} produit${n > 1 ? 's' : ''}` : 'Sur demande')(produits.filter(x => x.categorie === c.slug).length)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

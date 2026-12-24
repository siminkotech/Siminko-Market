import { Link } from 'react-router-dom'
import { categories, type Produit } from '../data'
import { urlPhoto } from '../photos'
import Titre from './Titre'

export default function Collections({ produits }: { produits: Produit[] }) {
  const liste = categories.map(c => ({ ...c, articles: produits.filter(p => p.categorie === c.slug && p.photos?.length) })).filter(c => c.articles.length)
  if (!liste.length) return null
  return (
    <section>
      <Titre>Nos collections</Titre>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
        {liste.map(c => (
          <Link key={c.slug} to={`/categorie/${c.slug}`} className="group flex items-center justify-between gap-2 overflow-hidden rounded-2xl bg-night p-3 text-white md:gap-3 md:rounded-3xl md:p-6">
            <span className="min-w-0"><b className="block text-sm md:text-2xl">{c.nom}</b><span className="mt-1 block text-xs text-white/80 md:text-base">{c.articles.length} article{c.articles.length > 1 ? 's' : ''} →</span></span>
            <img src={urlPhoto(c.articles[0].photos![0])} alt="" loading="lazy" decoding="async" className="h-12 w-12 shrink-0 rounded-xl md:h-32 md:w-32 md:rounded-2xl bg-white object-contain transition group-hover:scale-105" />
          </Link>
        ))}
      </div>
    </section>
  )
}

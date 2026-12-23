import { Link, useParams } from 'react-router-dom'
import { categories } from './data'
import Grille from './Grille'
import { useBoutique } from './pays'
const Titre = ({ children }: { children: string }) => <h2 className="mb-3 mt-10 text-2xl font-extrabold">{children}</h2>

export function Accueil() {
  const { produits, etat } = useBoutique()
  return (
    <>
      <section className="rounded-2xl bg-sun p-6 md:p-10">
        <h1 className="max-w-xl text-4xl font-extrabold leading-tight md:text-5xl">Des articles AliExpress et Alibaba, à payer en Mobile Money</h1>
        <p className="mt-3">Choisissez, payez depuis votre téléphone, nous commandons pour vous.</p>
        <a href="#populaires" className="mt-5 inline-block rounded-lg bg-indigo px-6 py-3 font-semibold text-white">Voir les produits</a>
      </section>
      <Titre>Catégories</Titre>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-5">
        {categories.map(c => (
          <Link key={c.slug} to={`/categorie/${c.slug}`} className="rounded-lg bg-white py-3 text-center text-sm">
            <span aria-hidden className="block text-3xl">{c.icone}</span>{c.nom}
          </Link>
        ))}
      </div>
      <div id="populaires" className="scroll-mt-28"><Titre>Produits populaires</Titre></div>
      <Grille liste={produits.filter(p => !p.ancienPrix)} />
      <p role="status">{etat}</p>
      <Titre>Promotions</Titre>
      <Grille liste={produits.filter(p => p.ancienPrix)} />
      <Titre>Nos engagements</Titre>
      <ul className="list-disc space-y-1 pl-5">
        <li>Prix en FCFA ou en GNF</li><li>Commande simple depuis votre mobile</li><li><Link to="/suivi" className="underline">Suivi de votre commande</Link></li>
      </ul>
    </>
  )
}

export function Categorie() {
  const { slug } = useParams()
  const { produits, etat } = useBoutique()
  const cat = categories.find(c => c.slug === slug)
  if (!cat) return <p>Catégorie introuvable. <Link to="/" className="underline">Retour à l’accueil</Link></p>
  return (
    <>
      <h1 className="mb-4 text-3xl font-extrabold">{cat.nom}</h1>
      <p role="status">{etat}</p>
      <Grille liste={produits.filter(p => p.categorie === slug)} />
    </>
  )
}

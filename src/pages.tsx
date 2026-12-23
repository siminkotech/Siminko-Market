import { Link, useParams } from 'react-router-dom'
import { categories } from './data'
import { useContenu } from './contenu'
import Grille from './Grille'
import { urlPhoto } from './photos'
import { useBoutique } from './pays'
const Titre = ({ children }: { children: string }) => <h2 className="mb-3 mt-8 text-xl font-extrabold">{children}</h2>

export function Accueil() {
  const { produits, etat } = useBoutique()
  const { contenu } = useContenu()
  const promos = produits.filter(p => p.remise)
  const max = Math.max(0, ...promos.map(p => p.remise ?? 0))
  const vitrine = produits.filter(p => p.photos?.length).slice(0, 3)
  return (
    <>
      <section className="grid items-center gap-6 rounded-2xl bg-gradient-to-br from-night via-[#241064] to-indigo p-6 text-white md:grid-cols-2 md:p-10" style={contenu.banniere ? { backgroundImage: `linear-gradient(rgb(10 16 47 / .7), rgb(10 16 47 / .7)), url("${urlPhoto(contenu.banniere)}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">{contenu.titre}</h1>
          <p className="mt-3 text-lg">{contenu.texte}</p>
          <Link to="/catalogue" className="mt-5 inline-block rounded-full bg-indigo px-6 py-3 font-semibold ring-1 ring-white/40">{contenu.bouton}</Link>
        </div>
        <div aria-hidden className="flex items-end justify-center gap-3">
          {vitrine.map((p, i) => <img key={p.id} src={urlPhoto(p.photos![0])} alt="" className={`aspect-[3/4] w-1/3 rounded-2xl object-cover shadow-2xl ${i === 1 ? 'mb-6' : ''}`} />)}
        </div>
      </section>
      <ul className="relative -mt-3 mx-3 flex flex-wrap justify-around gap-3 rounded-xl bg-white p-4 font-semibold shadow-md">
        <li>🛡️ Capture de paiement vérifiée</li><li>🟠 Orange Money (Guinée)</li><li>🐧 Wave (Sénégal, Côte d’Ivoire)</li><li>📦 Suivi de commande</li>
      </ul>
      <Titre>Nos catégories</Titre>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-5 lg:grid-cols-8">
        {categories.map(c => (
          <Link key={c.slug} to={`/categorie/${c.slug}`} className="rounded-xl border border-indigo/15 bg-indigo/5 p-3 text-center text-sm font-semibold">
            <span aria-hidden className="block text-3xl">{c.icone}</span>{c.nom}
          </Link>
        ))}
      </div>
      <Titre>Nos produits</Titre>
      <p role="status">{etat}</p>
      <Grille liste={produits.slice(0, 20)} />
      <Link to="/catalogue" className="mt-3 block text-right font-semibold text-indigo">Voir tous les produits</Link>
      <section className="mt-8 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-indigo p-6 text-white"><h2 className="text-2xl font-extrabold">Payez facilement avec votre Mobile Money</h2><p className="mt-2">Orange Money ou Wave</p><Link to="/info/faq" className="mt-4 inline-block rounded-full bg-white px-5 py-2 font-semibold text-night">En savoir plus</Link></div>
        <div className="rounded-2xl bg-night p-6 text-white"><h2 className="text-2xl font-extrabold">Nos offres du moment</h2>{max > 0 && <p className="text-3xl font-extrabold text-sun">Jusqu’à -{max}%</p>}<Link to="/promotions" className="mt-4 inline-block rounded-full bg-white px-5 py-2 font-semibold text-night">Voir les promotions</Link></div>
      </section>
      <ul className="mt-3 flex flex-wrap justify-around gap-3 rounded-xl bg-indigo/5 p-4 font-semibold"><li>🚚 Livraison en Guinée, Sénégal, Côte d’Ivoire</li><li>🛡️ Paiement vérifié</li><li>🎧 <Link to="/contact">Service client</Link></li><li>📦 <Link to="/suivi">Suivi de commande</Link></li></ul>
      <section className="mt-8 rounded-xl bg-white p-5">
        <h2 className="text-xl font-extrabold">Achat en ligne en Guinée, à Conakry et au-delà</h2>
        <p className="mt-2">Siminko Market est une boutique en ligne pour commander des articles AliExpress et Alibaba depuis la Guinée et payer par Orange Money. Au Sénégal et en Côte d’Ivoire, le paiement se fait par Wave.</p>
        <p className="mt-2">Téléphones, informatique, mode, maison, beauté : choisissez vos articles, commandez depuis votre mobile et suivez votre commande.</p>
      </section>
      {promos.length > 0 && <>
        <Titre>En promotion</Titre>
        <div className="mt-3"><Grille liste={promos} /></div>
      </>}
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

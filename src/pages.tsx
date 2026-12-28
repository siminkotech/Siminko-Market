import Nouveautes from './accueil/Nouveautes'
import Questions from './accueil/Questions'
import { Fragment, type ReactNode } from 'react'
import { lireSections } from './accueil/sections'
import { Link, useParams } from 'react-router-dom'
import { categories } from './data'
import { useContenu } from './contenu'
import Grille from './Grille'
import Banniere from './Banniere'
import Avantages from './accueil/Avantages'
import CategoriesPopulaires from './accueil/CategoriesPopulaires'
import Offres from './accueil/Offres'
import Tendance from './accueil/Tendance'
import Pourquoi from './accueil/Pourquoi'
import Temoignages from './accueil/Temoignages'
import Collections from './accueil/Collections'
import { useBoutique } from './pays'
const Titre = ({ children }: { children: string }) => <h2 className="mb-3 mt-7 text-center text-lg font-extrabold md:mb-5 md:mt-14 md:text-3xl">{children}</h2>

export function Accueil() {
  const { produits, etat } = useBoutique()
  const { contenu } = useContenu()
  const blocs: Record<string, ReactNode> = {
    banniere: <Banniere />,
    avantages: <Avantages />,
    categories: <><CategoriesPopulaires produits={produits} /><Nouveautes produits={produits} /></>,
    demande: (
      <section className="mt-4 grid gap-3 md:mt-6 md:grid-cols-2 md:gap-4">
        <div className="rounded-3xl bg-night p-4 text-white md:p-7">
          <h2 className="text-lg font-extrabold leading-snug md:text-2xl">{contenu.demandeTitre}</h2>
          <p className="mt-2 text-sm text-white/85 md:text-base">{contenu.demandeTexte}</p>
          <ol className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold md:mt-4 md:text-sm">{['1. Votre demande', '2. Notre prix', '3. Votre accord et paiement', '4. Achat et livraison'].map(e => <li key={e} className="rounded-xl bg-white/10 p-2 md:p-3">{e}</li>)}</ol>
          <Link to="/demande" className="mt-3 inline-block rounded-full bg-sun px-6 py-2.5 md:mt-5 md:px-7 md:py-3 font-extrabold text-night">{contenu.menuDemande}</Link>
        </div>
        <div className="flex flex-col items-start justify-center rounded-3xl border-2 border-indigo/20 bg-white p-4 md:p-7">
          <h2 className="text-lg font-extrabold leading-snug md:text-2xl">Achetez dans notre boutique</h2>
          <p className="mt-2 text-sm md:text-base">Choisissez un article proposé par Siminko Market, ajoutez-le au panier et commandez.</p>
          <Link to="/catalogue" className="mt-3 rounded-full bg-indigo px-6 py-2.5 md:mt-5 md:px-7 md:py-3 font-extrabold text-white">{contenu.boutonArticles}</Link>
        </div>
      </section>
    ),
    offres: <Offres produits={produits} />,
    articles: <Tendance produits={produits} titre={contenu.titreArticles} />,
    collections: <Collections produits={produits} />,
    etapes: <>
      <Titre>{contenu.titreEtapes}</Titre>
      <ol className="grid gap-2 md:grid-cols-3 md:gap-4">
        {[[contenu.etape1, contenu.etape1Texte], [contenu.etape2, contenu.etape2Texte], [contenu.etape3, contenu.etape3Texte]].map(([titre, texte], i) => (
          <li key={titre} className="grid grid-cols-[auto_1fr] items-center gap-x-3 rounded-2xl bg-white p-3 md:block md:rounded-3xl md:p-6 md:text-center">
            <span className="row-span-2 grid h-9 w-9 place-items-center rounded-full bg-indigo md:mx-auto md:h-11 md:w-11 md:text-lg font-extrabold text-white">{i + 1}</span>
            <h3 className="font-extrabold md:mt-3 md:text-xl">{titre}</h3>
            <p className="text-sm md:mt-1 md:text-base">{texte}</p>
          </li>
        ))}
      </ol>
    </>,
    pourquoi: <Pourquoi />,
    avis: <Temoignages />,
  }
  return (
    <>
      <p role="status">{etat}</p>
      {lireSections((contenu as Record<string, string>).sections).filter(x => x.active).map(x => <Fragment key={x.cle}>{blocs[x.cle]}</Fragment>)}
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

import MenuMobile from './MenuMobile'
import Suggestions, { retenir } from './Suggestions'
import { useEffect } from 'react'
import { Menu, Search, ShoppingCart, User } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Abonnement } from './Infos'
import { categories } from './data'
import { urlPhoto } from './photos'
import { useProduits } from './supabase'
import Reseaux from './Reseaux'
import { useContenu } from './contenu'
import { usePanier } from './panierStore'
import { choisirPays, PAYS, usePays, type CodePays } from './pays'
export default function Layout() {
  const nombre = Object.values(usePanier()).reduce((s, n) => s + n, 0)
  const pays = usePays()
  const { contenu } = useContenu()
  const { pathname, search } = useLocation()
  const { produits } = useProduits()
  const rayons = categories.filter(c => produits.some(p => p.categorie === c.slug))
  const liens = [['/', contenu.menuAccueil], ['/catalogue', contenu.menuBoutique], ['/demande', contenu.menuDemande], ['/promotions', contenu.menuPromos], ['/info/faq', contenu.menuFaq], ['/contact', contenu.menuContact]]
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname, search.match(/page=\d+/)?.[0]])
  const logo = contenu.logo ? urlPhoto(contenu.logo) : '/logo-siminko.png'
  useEffect(() => {
    const style = document.documentElement.style
    style.setProperty('--color-indigo', contenu.couleur)
    style.setProperty('--color-night', contenu.sombre)
    return () => { style.removeProperty('--color-indigo'); style.removeProperty('--color-night') }
  }, [contenu.couleur, contenu.sombre])
  useEffect(() => {
    const noms: Record<string, string> = { '/catalogue': 'Boutique', '/promotions': 'Promotions', '/contact': 'Contact', '/info/faq': 'Questions fréquentes', '/suivi': 'Suivre ma commande', '/panier': 'Panier', '/compte': 'Mon compte' }
    const nom = noms[pathname] ?? categories.find(c => pathname === `/categorie/${c.slug}`)?.nom
    document.title = nom ? `${nom} | Siminko Market` : 'Siminko Market | Achat en ligne en Guinée, Conakry : Orange Money'
  }, [pathname])
  return (
    <>
      <a href="#contenu" className="sr-only rounded-xl bg-white p-3 font-semibold focus:not-sr-only focus:absolute focus:z-50">Aller au contenu</a>
      {contenu.annonce && <p className="bg-sun px-4 py-1 text-center text-sm font-semibold">{contenu.annonce}</p>}
      <div className="flex items-center justify-between gap-2 bg-night px-4 py-1 text-xs text-white">
        <span className="min-w-0 line-clamp-2 leading-tight">{contenu.bandeau}</span>
        <select aria-label="Pays et devise" value={pays} onChange={e => choisirPays(e.target.value as CodePays)} className="shrink-0 rounded bg-night py-1">
          {Object.entries(PAYS).map(([code, p]) => <option key={code} value={code}>{p.nom} ({p.devise})</option>)}
        </select>
      </div>
      {/* Sur téléphone, seuls le logo et la recherche restent fixes : le menu défile avec la page. */}
      <header className="contents md:sticky md:top-0 md:z-10 md:block md:bg-white md:shadow-sm">
        <div className="sticky top-0 z-10 mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1.5 bg-white px-3 py-2 shadow-sm md:static md:gap-x-3 md:gap-y-2 md:px-4 md:py-3 md:shadow-none">
          <Link to="/" className="mr-auto md:mr-2"><img src={logo} alt={contenu.nom} width={139} height={48} className="h-10 w-auto md:h-16" /></Link>
          <form action="/catalogue" role="search" className="order-last flex w-full rounded-xl border-2 border-indigo/30 bg-white p-1 focus-within:border-indigo md:order-none md:w-auto md:flex-1">
            <input name="q" type="search" list="suggestions" autoComplete="off" onBlur={e => retenir(e.target.value)} aria-label="Rechercher un produit" placeholder={contenu.recherche} className="min-w-0 flex-1 rounded-xl px-3 py-1.5 text-base md:px-4 md:py-2" />
            <Suggestions />
            <button aria-label="Rechercher" className="btn btn-plein"><Search aria-hidden size={22} /></button>
          </form>
          <Link to="/compte" className="btn !px-2" aria-label="Mon compte"><User aria-hidden /><span className="hidden lg:inline">Mon compte</span></Link>
          <Link to="/panier" className="btn bg-indigo/10 !px-3 text-indigo" aria-label={`Panier (${nombre})`}><ShoppingCart aria-hidden />{nombre}</Link>
          <Link to="/demande" className="btn btn-plein hidden md:inline-flex">{contenu.menuDemande}</Link>
        </div>
        <div className="relative z-[5] mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-indigo/10 bg-white px-3 py-1 md:px-4">
          {rayons.length > 0 && <details key={pathname + search} className="relative shrink-0">
            <summary className="btn cursor-pointer list-none bg-night text-white"><Menu aria-hidden size={18} />Catégories</summary>
            <div className="absolute left-0 top-full z-20 mt-1 w-56 rounded-2xl bg-white p-2 shadow-lg">{rayons.map(c => <Link key={c.slug} to={`/categorie/${c.slug}`} className="block rounded-xl px-3 py-2 hover:bg-indigo/10">{c.nom}</Link>)}</div>
          </details>}
          <nav aria-label="Menu" className="flex min-w-0 flex-wrap justify-center gap-x-1 whitespace-nowrap text-sm font-semibold md:text-base">
            {liens.map(([to, nom]) => <NavLink key={to} to={to} end className={({ isActive }) => `border-b-[3px] px-2 py-1.5 md:px-3 md:py-2 ${to === '/demande' ? 'md:hidden' : ''} ${isActive ? 'border-indigo text-indigo' : 'border-transparent hover:text-indigo'}`}>{nom}</NavLink>)}
          </nav>
        </div>
      </header>
      <main id="contenu" className="mx-auto max-w-6xl px-3 py-3 md:px-4 md:py-4"><div key={pathname} className="entree"><Outlet /></div></main>
      <Abonnement />
      <footer className="border-t-4 border-indigo bg-night px-4 py-6 text-sm text-white md:py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          <div><img src={logo} alt="" className="mb-3 h-16 rounded-xl bg-white p-2" /><p>{contenu.pied}</p><Reseaux /></div>
          {([['Liens utiles', liens], ['Catégories', rayons.map(c => [`/categorie/${c.slug}`, c.nom])], ['Informations', [['/info/mentions-legales', 'Mentions légales'], ['/info/confidentialite', 'Confidentialité'], ['/info/conditions', 'Conditions d’utilisation'], ['/suivi', 'Suivre ma commande']]]] as [string, string[][]][]).map(([titre, liens]) => (
            <div key={titre}><h2 className="mb-2 text-base font-semibold">{titre}</h2>{liens.map(([to, nom]) => <Link key={to} to={to} className="block py-1 text-white/80 hover:text-white">{nom}</Link>)}</div>
          ))}
        </div>
        <p className="mt-6 border-t border-white/15 pt-4 text-center"><span className="mr-2 inline-flex gap-2">Paiement : <b className="rounded-lg bg-white/10 px-3 py-1">Orange Money</b><b className="rounded-lg bg-white/10 px-3 py-1">Wave</b></span> © {new Date().getFullYear()} Siminko Market</p>
      </footer>
      <MenuMobile />
    </>
  )
}

import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Abonnement } from './Infos'
import { categories } from './data'
import { urlPhoto } from './photos'
import { useContenu } from './contenu'
import { usePanier } from './panierStore'
import { choisirPays, PAYS, usePays, type CodePays } from './pays'
export default function Layout() {
  const nombre = Object.values(usePanier()).reduce((s, n) => s + n, 0)
  const pays = usePays()
  const { contenu } = useContenu()
  const { pathname } = useLocation()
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
      {contenu.annonce && <p className="bg-sun px-4 py-1 text-center text-sm font-semibold">{contenu.annonce}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-night px-4 py-1 text-xs text-white">
        <span>Articles AliExpress et Alibaba · Orange Money et Wave</span>
        <select aria-label="Pays et devise" value={pays} onChange={e => choisirPays(e.target.value as CodePays)} className="rounded bg-night py-1">
          {Object.entries(PAYS).map(([code, p]) => <option key={code} value={code}>{p.nom} ({p.devise})</option>)}
        </select>
      </div>
      <header className="sticky top-0 z-10 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2">
          <Link to="/"><img src={logo} alt={contenu.nom} className="h-14" /></Link>
          <nav aria-label="Menu" className="order-last flex w-full gap-2 overflow-x-auto whitespace-nowrap text-sm font-semibold md:order-none md:w-auto">
            {[['/', 'Accueil'], ['/catalogue', 'Boutique'], ['/promotions', 'Promotions'], ['/info/faq', 'FAQ'], ['/contact', 'Contact']].map(([to, nom]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `rounded-full px-4 py-2 ${isActive ? 'bg-indigo text-white' : ''}`}>{nom}</NavLink>
            ))}
          </nav>
          <form action="/catalogue" role="search" className="ml-auto"><input name="q" type="search" aria-label="Rechercher un produit" placeholder="Rechercher un produit…" className="w-44 rounded-full border border-indigo/20 bg-mist px-4 py-2 lg:w-56" /></form>
          <Link to="/compte" className="text-sm font-semibold">👤 Mon compte</Link>
          <Link to="/panier" className=" rounded-full bg-indigo/10 px-4 py-2 font-semibold text-indigo">🛒 Panier ({nombre})</Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-4"><Outlet /></main>
      <Abonnement />
      <footer className="bg-night px-4 py-8 text-sm text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 md:grid-cols-4">
          <div><img src={logo} alt="" className="mb-2 h-14 rounded bg-white p-1" /><p>{contenu.pied}</p></div>
          {([['Liens utiles', [['/', 'Accueil'], ['/catalogue', 'Boutique'], ['/promotions', 'Promotions'], ['/info/faq', 'FAQ'], ['/contact', 'Contact']]], ['Catégories', categories.slice(0, 6).map(c => [`/categorie/${c.slug}`, c.nom])], ['Informations', [['/info/mentions-legales', 'Mentions légales'], ['/info/confidentialite', 'Confidentialité'], ['/info/conditions', 'Conditions d’utilisation'], ['/suivi', 'Suivre ma commande']]]] as [string, string[][]][]).map(([titre, liens]) => (
            <div key={titre}><b className="mb-2 block">{titre}</b>{liens.map(([to, nom]) => <Link key={to} to={to} className="block py-1">{nom}</Link>)}</div>
          ))}
        </div>
        <p className="mt-6 border-t border-white/15 pt-4 text-center">Paiement : Orange Money et Wave · © {new Date().getFullYear()} Siminko Market</p>
      </footer>
    </>
  )
}

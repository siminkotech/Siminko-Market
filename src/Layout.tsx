import { Link, NavLink, Outlet } from 'react-router-dom'
import { categories } from './data'
import { usePanier } from './panierStore'
import { choisirPays, PAYS, usePays, type CodePays } from './pays'
import { useReglages } from './reglagesStore'
export default function Layout() {
  const nombre = Object.values(usePanier()).reduce((s, n) => s + n, 0)
  const pays = usePays()
  const reglages = useReglages()
  return (
    <>
      <header className="sticky top-0 z-10 bg-indigo text-white">
        <div className="mx-auto max-w-5xl px-4">
          <Link to="/" className="block py-3 font-display text-2xl font-extrabold">Siminko Market</Link>
          <Link to="/panier" className="absolute right-4 top-4 font-semibold">Panier ({nombre})</Link>
          <select aria-label="Pays de livraison" value={pays} onChange={e => choisirPays(e.target.value as CodePays)} className="mb-1 rounded bg-white px-2 py-1 text-sm text-ink">
            {Object.entries(PAYS).filter(([code]) => code === 'gn' || reglages[code as CodePays]).map(([code, p]) => <option key={code} value={code}>{p.nom} ({p.devise})</option>)}
          </select>
          <nav aria-label="Catégories" className="flex gap-5 overflow-x-auto whitespace-nowrap">
            {[{ slug: '', nom: 'Accueil' }, { slug: 'catalogue', nom: 'Catalogue' }, ...categories].map(c => (
              <NavLink key={c.slug} to={c.slug === 'catalogue' ? '/catalogue' : c.slug ? `/categorie/${c.slug}` : '/'} end
                className={({ isActive }) => `border-b-4 py-2 ${isActive ? 'border-sun font-semibold' : 'border-transparent'}`}>
                {c.nom}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6"><Outlet /></main>
      <footer className="px-4 py-8 text-center text-sm">Siminko Market, version de démonstration</footer>
    </>
  )
}

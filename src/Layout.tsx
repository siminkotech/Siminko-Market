import { Link, NavLink, Outlet } from 'react-router-dom'
import { categories } from './data'
export default function Layout() {
  return (
    <>
      <header className="sticky top-0 z-10 bg-indigo text-white">
        <div className="mx-auto max-w-5xl px-4">
          <Link to="/" className="block py-3 font-display text-2xl font-extrabold">Siminko Market</Link>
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

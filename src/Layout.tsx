import { Link, NavLink, Outlet } from 'react-router-dom'
import { categories } from './data'
import { useContenu } from './contenu'
import { usePanier } from './panierStore'
import { choisirPays, PAYS, usePays, type CodePays } from './pays'
export default function Layout() {
  const nombre = Object.values(usePanier()).reduce((s, n) => s + n, 0)
  const pays = usePays()
  const { contenu } = useContenu()
  return (
    <>
      {contenu.annonce && <p className="bg-sun px-4 py-1 text-center text-sm font-semibold">{contenu.annonce}</p>}
      <header className="sticky top-0 z-10 bg-indigo text-white">
        <div className="mx-auto max-w-5xl px-4">
          <Link to="/" className="block py-3 font-display text-2xl font-extrabold">{contenu.nom}</Link>
          <Link to="/panier" className="absolute right-4 top-4 font-semibold">Panier ({nombre})</Link>
          <label className="mb-1 flex items-center gap-2 text-sm">Prix en
            <select value={pays} onChange={e => choisirPays(e.target.value as CodePays)} className="rounded bg-white px-2 py-1 text-ink">
              {Object.entries(PAYS).map(([code, p]) => <option key={code} value={code}>{p.devise}, {p.nom}</option>)}
            </select>
          </label>
          <nav aria-label="Catégories" className="flex gap-5 overflow-x-auto whitespace-nowrap">
            {[{ slug: '', nom: 'Accueil' }, { slug: 'catalogue', nom: 'Catalogue' }, { slug: 'suivi', nom: 'Suivi' }, ...categories].map(c => (
              <NavLink key={c.slug} to={c.slug === 'catalogue' || c.slug === 'suivi' ? `/${c.slug}` : c.slug ? `/categorie/${c.slug}` : '/'} end
                className={({ isActive }) => `border-b-4 py-2 ${isActive ? 'border-sun font-semibold' : 'border-transparent'}`}>
                {c.nom}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6"><Outlet /></main>
      <footer className="space-y-2 px-4 py-8 text-center text-sm">
        <Link to="/suivi" className="block font-semibold underline">Suivre ma commande</Link>
        <p>{contenu.pied}</p>
      </footer>
    </>
  )
}

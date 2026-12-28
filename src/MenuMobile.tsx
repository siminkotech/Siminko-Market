import { NavLink } from 'react-router-dom'
import { Home, Store, PlusCircle, ShoppingCart, User } from 'lucide-react'
import { usePanier } from './panierStore'

const liens = [['/', 'Accueil', Home], ['/catalogue', 'Boutique', Store], ['/demande', 'Demander', PlusCircle], ['/panier', 'Panier', ShoppingCart], ['/compte', 'Compte', User]] as const

export default function MenuMobile() {
  const nombre = Object.values(usePanier()).reduce((s, n) => s + n, 0)
  return (
    <nav aria-label="Menu principal mobile" className="menu-mobile fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-bord bg-white md:hidden">
      {liens.map(([to, nom, Icone]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${isActive ? 'text-indigo' : 'text-gris'}`}>
          <Icone aria-hidden size={22} />{nom}
          {to === '/panier' && nombre > 0 && <span className="absolute right-3 top-1 rounded-full bg-orange px-1.5 text-night">{nombre}</span>}
        </NavLink>
      ))}
    </nav>
  )
}

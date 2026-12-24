import { Link } from 'react-router-dom'

export default function Titre({ children, lien }: { children: string; lien?: string }) {
  return (
    <div className="mb-3 mt-6 flex md:mb-4 md:mt-12 items-center justify-between gap-3">
      <h2 className="border-l-4 border-indigo pl-3 text-lg font-bold leading-snug md:text-2xl">{children}</h2>
      {lien && <Link to={lien} className="btn shrink-0 whitespace-nowrap !px-1 text-sm text-indigo">Voir tout →</Link>}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FenetreAchat from './FenetreAchat'
import { categories, type Produit } from './data'
import Etiquettes from './Etiquettes'
import { urlPhoto } from './photos'
export default function Grille({ liste, centre, remplir }: { liste: Produit[]; centre?: boolean; remplir?: boolean }) {
  const [achat, setAchat] = useState<Produit | null>(null)
  const [ajoute, setAjoute] = useState('')
  useEffect(() => {
    if (!ajoute) return
    const t = setTimeout(() => setAjoute(''), 3500)
    return () => clearTimeout(t)
  }, [ajoute])
  return (
    <>
    <ul className={`grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2 md:gap-3 ${remplir ? 'md:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]' : 'md:grid-cols-[repeat(auto-fill,minmax(11rem,13rem))]'} ${centre ? 'md:justify-center' : ''}`}>
      {liste.map(p => (
        <li key={p.id} className="relative flex flex-col overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm transition-shadow hover:shadow-md">
          {!!p.remise && <span className="absolute left-2 top-2 z-10 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{p.remise}%</span>}
          {/* Cadre de taille fixe : la photo le remplit, quelle que soit sa forme. */}
          <button type="button" onClick={() => setAchat(p)} tabIndex={-1} aria-hidden className="relative block aspect-[3/4] w-full cursor-pointer overflow-hidden bg-indigo/5">
            {p.photos?.length
              ? <img src={urlPhoto(p.photos[0])} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              : <span className="absolute inset-0 grid place-items-center text-5xl">{categories.find(c => c.slug === p.categorie)?.icone}</span>}
          </button>
          <div className="flex flex-1 flex-col gap-2 p-2">
            <h3 className="line-clamp-2 h-[2.75em] text-sm font-semibold leading-snug" title={p.nom}>{p.nom}</h3>
            <Etiquettes id={p.id} />
            <button type="button" onClick={() => setAchat(p)} aria-haspopup="dialog" aria-label={`Acheter ${p.nom}`} className="mt-auto block w-full cursor-pointer rounded-lg bg-indigo py-2 text-center text-sm font-semibold text-white">Acheter</button>
          </div>
        </li>
      ))}
    </ul>
    {achat && <FenetreAchat key={achat.id} p={achat} fermer={() => setAchat(null)} ajoute={nom => { setAchat(null); setAjoute(nom) }} />}
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-4 z-30 flex justify-center">
      {ajoute && <p className="entree-notif pointer-events-auto flex items-center gap-3 rounded-2xl bg-night px-4 py-3 text-sm font-semibold text-white shadow-lg">
        Ajouté au panier : {ajoute}<Link to="/panier" className="shrink-0 rounded-lg bg-sun px-3 py-2 text-ink">Voir le panier</Link>
      </p>}
    </div>
    </>
  )
}

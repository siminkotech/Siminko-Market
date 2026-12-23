import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categories } from './data'
import Grille from './Grille'
import { changerQuantite, usePanier } from './panierStore'
import { argent, PAYS, useBoutique, usePays } from './pays'
import { urlPhoto } from './photos'

export default function Fiche() {
  const { id } = useParams()
  return <Contenu key={id} id={id} />
}

function Contenu({ id }: { id?: string }) {
  const { produits, etat } = useBoutique()
  const { devise, moyen } = PAYS[usePays()]
  const panier = usePanier()
  const [choix, setChoix] = useState(0)
  const [nombre, setNombre] = useState(1)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const p = produits.find(x => String(x.id) === id)

  if (etat) return <p role="status">{etat}</p>
  if (!p) return <p>Ce produit n’est pas disponible. <Link to="/catalogue" className="underline">Voir le catalogue</Link></p>
  const categorie = categories.find(c => c.slug === p.categorie)
  const photos = p.photos ?? []
  const quantite = panier[p.id] ?? 0
  const similaires = produits.filter(x => x.categorie === p.categorie && x.id !== p.id && !x.rupture).slice(0, 4)

  return (
    <>
    <article className="grid gap-6 md:grid-cols-2">
      <div>
        <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-white text-8xl">
          {photos.length
            ? <img src={urlPhoto(photos[choix] ?? photos[0])} alt={p.nom} className="h-full w-full object-contain" />
            : <span aria-hidden>{categorie?.icone}</span>}
        </div>
        {photos.length > 1 && (
          <div className="mt-2 grid grid-cols-4 gap-2">
            {photos.map((chemin, i) => (
              <button key={chemin} aria-label={`Photo ${i + 1}`} aria-pressed={i === choix} onClick={() => setChoix(i)}
                className={`aspect-square overflow-hidden rounded-lg border-2 bg-white ${i === choix ? 'border-indigo' : 'border-transparent'}`}>
                <img src={urlPhoto(chemin)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="space-y-3">
        <Link to={`/categorie/${p.categorie}`} className="text-sm underline">{categorie?.nom}</Link>
        <h1 className="text-3xl font-extrabold">{p.nom}</h1>
        <p className="font-display text-3xl font-extrabold text-indigo">{argent(p.prix, devise)}</p>
        {p.ancienPrix && <p className="text-ink/60 line-through">{argent(p.ancienPrix, devise)}</p>}
        {p.rupture
          ? <p className="font-semibold text-red-700">Rupture de stock</p>
          : <div className="flex gap-2">
              <div className="flex items-center rounded-lg border border-ink/20 bg-white">
                <button aria-label="Diminuer la quantité" className="px-4 py-3 text-xl" onClick={() => setNombre(Math.max(1, nombre - 1))}>−</button>
                <span aria-live="polite" className="w-8 text-center">{nombre}</span>
                <button aria-label="Augmenter la quantité" className="px-4 py-3 text-xl" onClick={() => setNombre(Math.min(20, nombre + 1))}>+</button>
              </div>
              <button className="flex-1 rounded-lg bg-indigo py-3 font-semibold text-white" onClick={() => { changerQuantite(p.id, quantite + nombre); setNombre(1) }}>Ajouter au panier</button>
            </div>}
        {quantite > 0 && <Link to="/panier" className="block rounded-lg bg-sun py-3 text-center font-semibold">Voir le panier ({quantite} de cet article)</Link>}
        {p.delai && <p>Livraison estimée : <strong>{p.delai}</strong></p>}
        <p className="text-sm">Paiement par {moyen}.</p>
        {p.description && <p className="whitespace-pre-line pt-2">{p.description}</p>}
      </div>
    </article>
    {similaires.length > 0 && (
      <section>
        <h2 className="mb-3 mt-10 text-2xl font-extrabold">Produits similaires</h2>
        <Grille liste={similaires} />
      </section>
    )}
    </>
  )
}

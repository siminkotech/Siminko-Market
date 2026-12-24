import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categories } from './data'
import Grille from './Grille'
import Avis from './Avis'
import { changerQuantite, usePanier } from './panierStore'
import { argent, PAYS, useBoutique, usePays } from './pays'
import { urlPhoto } from './photos'
import { cleLigne } from './variantes'

function Choix({ nom, liste, valeur, choisir }: { nom: string; liste: string[]; valeur: string; choisir: (v: string) => void }) {
  if (!liste.length) return null
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{nom}</legend>
      <div className="flex flex-wrap gap-2">
        {liste.map(v => (
          <label key={v} className="cursor-pointer rounded-lg border-2 border-ink/15 bg-white px-4 py-2 has-checked:border-indigo has-checked:bg-indigo has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-sun">
            <input type="radio" name={nom} value={v} checked={valeur === v} onChange={() => choisir(v)} className="sr-only" />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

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
  const [tailleChoisie, setTaille] = useState('')
  const [couleurChoisie, setCouleur] = useState('')
  const [manque, setManque] = useState('')
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const p = produits.find(x => String(x.id) === id)

  if (etat) return <p role="status">{etat}</p>
  if (!p) return <p>Ce produit n’est pas disponible. <Link to="/catalogue" className="underline">Voir le catalogue</Link></p>
  const categorie = categories.find(c => c.slug === p.categorie)
  const photos = p.photos ?? []
  const tailles = p.tailles ?? []
  const couleurs = p.couleurs ?? []
  // Une option unique est choisie d'office.
  const taille = tailles.length === 1 ? tailles[0] : tailleChoisie
  const couleur = couleurs.length === 1 ? couleurs[0] : couleurChoisie
  const cle = cleLigne(p.id, taille, couleur)
  const quantite = Object.entries(panier).reduce((s, [k, n]) => (k.split('|')[0] === String(p.id) ? s + n : s), 0)
  function ajouter() {
    if (tailles.length && !taille) return setManque('Choisissez une taille.')
    if (couleurs.length && !couleur) return setManque('Choisissez une couleur.')
    setManque('')
    changerQuantite(cle, (panier[cle] ?? 0) + nombre)
    setNombre(1)
  }
  // Même catégorie d'abord, puis le reste ; les articles en stock avant les autres.
  const rang = (x: typeof p) => (x.categorie === p.categorie ? 0 : 2) + (x.rupture ? 1 : 0)
  const similaires = produits.filter(x => x.id !== p.id).sort((a, b) => rang(a) - rang(b)).slice(0, 6)
  const infos = [
    ['Catégorie', categorie?.nom], ['Tailles', tailles.join(', ')], ['Couleurs', couleurs.join(', ')],
    ['Disponibilité', p.rupture ? 'Indisponible pour le moment' : 'Disponible à la commande'],
    ['Livraison estimée', p.delai], ['Paiement', moyen], ['Référence', `SM-${p.id}`],
  ].filter(([, v]) => v)

  return (
    <>
    <nav aria-label="Fil d’Ariane" className="mb-3 flex gap-2 text-sm text-ink/70">
      <Link to="/catalogue" className="underline">Boutique</Link><span aria-hidden>›</span>
      <Link to={`/categorie/${p.categorie}`} className="underline">{categorie?.nom ?? p.categorie}</Link>
    </nav>
    <article className="grid gap-5 md:grid-cols-2 md:gap-8">
      <div>
        <div className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-white text-8xl">
          {photos.length
            ? <img src={urlPhoto(photos[choix] ?? photos[0])} alt={p.nom} className="absolute inset-0 h-full w-full object-contain" />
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
        <h1 className="text-2xl font-extrabold md:text-3xl">{p.nom}</h1>
        <p className="font-display text-3xl font-extrabold text-indigo">{p.prix ? argent(p.prix, devise) : 'Prix bientôt disponible'}</p>
        {p.ancienPrix && <p className="text-ink/60 line-through">{argent(p.ancienPrix, devise)}</p>}
        <>
          <Choix nom="Taille" liste={tailles} valeur={taille} choisir={v => { setTaille(v); setManque('') }} />
          <Choix nom="Couleur" liste={couleurs} valeur={couleur} choisir={v => { setCouleur(v); setManque('') }} />
        </>
        {manque && <p role="alert" className="font-semibold text-red-700">{manque}</p>}
        {p.rupture
          ? <div>
              <button disabled className="w-full rounded-lg bg-indigo py-3 font-semibold text-white opacity-50">Ajouter au panier</button>
              <p className="mt-2 font-semibold text-red-700">{p.prix ? 'Rupture de stock' : 'Pas encore disponible à la commande'}</p>
            </div>
          : <div className="flex gap-2">
              <div className="flex items-center rounded-lg border border-ink/20 bg-white">
                <button aria-label="Diminuer la quantité" className="px-4 py-3 text-xl" onClick={() => setNombre(Math.max(1, nombre - 1))}>−</button>
                <span aria-live="polite" className="w-8 text-center">{nombre}</span>
                <button aria-label="Augmenter la quantité" className="px-4 py-3 text-xl" onClick={() => setNombre(Math.min(20, nombre + 1))}>+</button>
              </div>
              <button className="flex-1 rounded-lg bg-indigo py-3 font-semibold text-white" onClick={ajouter}>Ajouter au panier</button>
            </div>}
        {quantite > 0 && <Link to="/panier" className="block rounded-lg bg-sun py-3 text-center font-semibold">Voir le panier ({quantite} de cet article)</Link>}
      </div>
    </article>
    <section className="mt-8 grid gap-3 md:grid-cols-2">
      {p.description && <div className="rounded-2xl bg-white p-4 md:p-6">
        <h2 className="mb-2 text-lg font-extrabold">Description</h2>
        <p className="whitespace-pre-line">{p.description}</p>
      </div>}
      <div className="rounded-2xl bg-white p-4 md:p-6">
        <h2 className="mb-2 text-lg font-extrabold">Informations sur l’article</h2>
        <dl className="divide-y divide-ink/10">
          {infos.map(([nom, valeur]) => <div key={nom} className="grid grid-cols-[9rem_1fr] gap-2 py-2"><dt className="text-ink/60">{nom}</dt><dd className="font-semibold">{valeur}</dd></div>)}
        </dl>
      </div>
    </section>
    <Avis produit={p.id} />
    {similaires.length > 0 && (
      <section>
        <h2 className="mb-3 mt-10 text-2xl font-extrabold">Articles similaires</h2>
        <Grille liste={similaires} />
      </section>
    )}
    </>
  )
}

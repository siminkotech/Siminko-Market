import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categories } from './data'
import Grille from './Grille'
import Avis from './Avis'
import Squelette from './Squelette'
import Etiquettes, { useInfos } from './Etiquettes'
import Choix from './Choix'
import { changerQuantite, usePanier } from './panierStore'
import { argent, PAYS, useBoutique, usePays } from './pays'
import { urlPhoto } from './photos'
import { cleLigne } from './variantes'

export default function Fiche() {
  const { id } = useParams()
  return <Contenu key={id} id={id} />
}

function Contenu({ id }: { id?: string }) {
  const { produits, etat } = useBoutique()
  const { devise, moyen } = PAYS[usePays()]
  const panier = usePanier()
  const info = useInfos().find(i => String(i.produit_id) === id)
  const min = info?.moq ?? 1
  const [choix, setChoix] = useState(0)
  const [nombre, setNombre] = useState(1)
  const [tailleChoisie, setTaille] = useState('')
  const [couleurChoisie, setCouleur] = useState('')
  const [manque, setManque] = useState('')
  const [zoom, setZoom] = useState(false)
  const [origine, setOrigine] = useState('center')
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const p = produits.find(x => String(x.id) === id)

  if (etat) return etat.startsWith('Chargement') ? <Squelette /> : <p role="status">{etat}</p>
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
    changerQuantite(cle, (panier[cle] ?? 0) + Math.max(min, nombre))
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
        <div className={`relative grid aspect-square place-items-center overflow-hidden rounded-2xl border border-bord bg-white text-8xl ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => setZoom(!zoom)} onMouseLeave={() => setZoom(false)}
          onPointerMove={e => { const c = e.currentTarget.getBoundingClientRect(); setOrigine(`${(e.clientX - c.left) / c.width * 100}% ${(e.clientY - c.top) / c.height * 100}%`) }}>
          {photos.length
            ? <img src={urlPhoto(photos[choix] ?? photos[0])} alt={p.nom} style={{ transformOrigin: origine }} className={`absolute inset-0 h-full w-full object-contain transition-transform ${zoom ? 'scale-[2.2]' : ''}`} />
            : <span aria-hidden>{categorie?.icone}</span>}
        </div>
        {photos.length > 0 && <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)} className="mt-1 text-sm text-gris underline">{zoom ? 'Réduire' : 'Agrandir la photo'}</button>}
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
        <Etiquettes id={p.id} />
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
                <button aria-label="Diminuer la quantité" className="px-4 py-3 text-xl" onClick={() => setNombre(Math.max(min, nombre - 1))}>−</button>
                <span aria-live="polite" className="w-8 text-center">{Math.max(min, nombre)}</span>
                <button aria-label="Augmenter la quantité" className="px-4 py-3 text-xl" onClick={() => setNombre(Math.min(20, Math.max(min, nombre) + 1))}>+</button>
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
        <h2 className="mb-2 text-lg font-extrabold">Caractéristiques</h2>
        <dl className="divide-y divide-ink/10">
          {infos.map(([nom, valeur]) => <div key={nom} className="grid grid-cols-[9rem_1fr] gap-2 py-2"><dt className="text-ink/60">{nom}</dt><dd className="font-semibold">{valeur}</dd></div>)}
        </dl>
      </div>
    </section>
    {info?.documents && <section className="mt-3 rounded-2xl bg-white p-4 md:p-6">
      <h2 className="mb-2 text-lg font-extrabold">Documents</h2>
      <ul>{info.documents.split('\n').map(l => l.split('|').map(x => x.trim())).filter(([, u]) => u?.startsWith('https://')).map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer noopener" className="text-indigo underline">{n || 'Document'}</a></li>)}</ul>
    </section>}
    <section className="mt-3 rounded-2xl bg-white p-4 md:p-6">
      <h2 className="mb-2 text-lg font-extrabold">Une question sur ce produit ?</h2>
      <p>Indiquez-nous la référence SM-{p.id}. <Link to="/contact" className="font-semibold text-indigo underline">Nous contacter</Link></p>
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

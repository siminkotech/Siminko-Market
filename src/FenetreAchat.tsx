import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import Choix from './Choix'
import { useInfos } from './Etiquettes'
import { categories, type Produit } from './data'
import { changerQuantite, usePanier } from './panierStore'
import { argent, PAYS, usePays } from './pays'
import { urlPhoto } from './photos'
import { cleLigne } from './variantes'

// Vues rapprochées qui complètent les vignettes quand l'article a moins de 4 photos.
const DETAILS = [['Haut', '50% 10%'], ['Milieu', '50% 50%'], ['Bas', '50% 90%']]

export default function FenetreAchat({ p, fermer, ajoute }: { p: Produit; fermer: () => void; ajoute: (nom: string) => void }) {
  const boite = useRef<HTMLDialogElement>(null)
  const { devise } = PAYS[usePays()]
  const panier = usePanier()
  const min = useInfos().find(i => i.produit_id === p.id)?.moq ?? 1
  const [vue, setVue] = useState(0)
  const [nombre, setNombre] = useState(1)
  const [tailleChoisie, setTaille] = useState('')
  const [couleurChoisie, setCouleur] = useState('')
  const [manque, setManque] = useState('')
  useEffect(() => { if (!boite.current?.open) boite.current?.showModal() }, [])

  const photos = p.photos ?? []
  const tailles = p.tailles ?? []
  const couleurs = p.couleurs ?? []
  const taille = tailles.length === 1 ? tailles[0] : tailleChoisie
  const couleur = couleurs.length === 1 ? couleurs[0] : couleurChoisie
  // Toutes les vues : les vraies photos, puis des détails de la première jusqu'à en avoir 4.
  const vues = photos.length ? [
    ...photos.map((chemin, i) => ({ chemin, nom: `Photo ${i + 1}`, position: '50% 50%', zoom: false })),
    ...DETAILS.slice(0, Math.max(0, 4 - photos.length)).map(([nom, position]) => ({ chemin: photos[0], nom: `Détail : ${nom.toLowerCase()}`, position, zoom: true })),
  ] : []
  const grande = vues[vue]
  const cadrage = (v: typeof grande) => ({ objectPosition: v.position, transformOrigin: v.position, transform: v.zoom ? 'scale(2)' : undefined })

  function ajouter() {
    if (tailles.length && !taille) return setManque('Choisissez une taille.')
    if (couleurs.length && !couleur) return setManque('Choisissez une couleur.')
    const cle = cleLigne(p.id, taille, couleur)
    changerQuantite(cle, (panier[cle] ?? 0) + Math.max(min, nombre))
    ajoute(p.nom)
  }

  return (
    <dialog ref={boite} onClose={fermer} onClick={e => { if (e.target === e.currentTarget) fermer() }} aria-label={`Acheter ${p.nom}`}
      className="fenetre m-auto max-h-[94dvh] w-[min(96vw,26rem)] overflow-y-auto rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-night/60 md:w-fit md:max-w-[96vw]">
      <div className="grid gap-3 p-3 md:grid-cols-[min(22rem,48dvh)_20rem] md:gap-5 md:p-4">
        <div className="min-w-0">
          <div className="relative grid h-[44dvh] place-items-center overflow-hidden rounded-xl bg-indigo/5 text-7xl md:aspect-[3/4] md:h-auto">
            {grande
              ? <img src={urlPhoto(grande.chemin)} alt={p.nom} className="absolute inset-0 h-full w-full object-cover" style={cadrage(grande)} />
              : <span aria-hidden>{categories.find(c => c.slug === p.categorie)?.icone}</span>}
          </div>
          {vues.length > 1 && <div className="mt-2 grid grid-cols-3 gap-2">
            {/* Les 3 vues qui ne sont pas affichées en grand. */}
            {vues.map((v, i) => ({ v, i })).filter(x => x.i !== vue).slice(0, 3).map(({ v, i }) => (
              <button key={i} type="button" aria-label={v.nom} onClick={() => setVue(i)} className="aspect-square cursor-pointer overflow-hidden rounded-lg border border-ink/15">
                <img src={urlPhoto(v.chemin)} alt="" className="h-full w-full object-cover" style={cadrage(v)} />
              </button>
            ))}
          </div>}
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-start gap-2">
            <h2 className="flex-1 text-xl font-extrabold">{p.nom}</h2>
            <button type="button" aria-label="Fermer" onClick={fermer} className="cursor-pointer rounded-full bg-mist p-2"><X aria-hidden size={20} /></button>
          </div>
          <p className="font-display text-2xl font-extrabold text-indigo">{p.prix ? argent(p.prix, devise) : 'Prix bientôt disponible'}</p>
          <Choix groupe={`achat-taille-${p.id}`} nom="Taille" liste={tailles} valeur={taille} choisir={v => { setTaille(v); setManque('') }} />
          <Choix groupe={`achat-couleur-${p.id}`} nom="Couleur" liste={couleurs} valeur={couleur} choisir={v => { setCouleur(v); setManque('') }} />
          {p.description && <p className="line-clamp-4 whitespace-pre-line text-sm text-ink/70">{p.description}</p>}
          <div className="sticky bottom-0 mt-auto space-y-2 bg-white py-1">
            {manque && <p role="alert" className="font-semibold text-red-700">{manque}</p>}
            {p.rupture
              ? <p className="font-semibold text-red-700">{p.prix ? 'Rupture de stock' : 'Pas encore disponible à la commande'}</p>
              : <div className="flex gap-2">
                  <div className="flex items-center rounded-lg border border-ink/20">
                    <button type="button" aria-label="Diminuer la quantité" className="px-3 py-3 text-xl" onClick={() => setNombre(Math.max(min, nombre - 1))}>−</button>
                    <span aria-live="polite" className="w-6 text-center">{Math.max(min, nombre)}</span>
                    <button type="button" aria-label="Augmenter la quantité" className="px-3 py-3 text-xl" onClick={() => setNombre(Math.min(20, Math.max(min, nombre) + 1))}>+</button>
                  </div>
                  <button type="button" onClick={ajouter} className="flex-1 cursor-pointer rounded-lg bg-indigo py-3 font-semibold text-white">Ajouter au panier</button>
                </div>}
            <Link to={`/produit/${p.id}`} onClick={fermer} className="block text-center text-sm underline">Voir la fiche complète et les avis</Link>
          </div>
        </div>
      </div>
    </dialog>
  )
}

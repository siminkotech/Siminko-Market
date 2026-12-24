import { useState } from 'react'
import type { Produit } from '../data'
import Grille from '../Grille'
import Titre from './Titre'

// 4 articles d'abord (un par catégorie en premier), puis chargement progressif.
export default function Tendance({ produits, titre }: { produits: Produit[]; titre: string }) {
  const [max, setMax] = useState(4)
  const premiers = produits.filter((p, i) => produits.findIndex(x => x.categorie === p.categorie) === i)
  const liste = [...premiers, ...produits.filter(p => !premiers.includes(p))]
  if (!liste.length) return null
  return (
    <section>
      <Titre lien="/catalogue">{titre}</Titre>
      <Grille liste={liste.slice(0, max)} centre />
      {max < liste.length && <p className="mt-5 text-center"><button onClick={() => setMax(max + 4)} className="btn btn-plein">Voir plus</button></p>}
    </section>
  )
}

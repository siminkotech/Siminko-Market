import Grille from '../Grille'
import type { Produit } from '../data'
import Titre from './Titre'

export default function Nouveautes({ produits }: { produits: Produit[] }) {
  if (!produits.length) return null
  return <section><Titre lien="/catalogue">Nouveautés</Titre><Grille liste={[...produits].sort((a, b) => b.id - a.id).slice(0, 4)} centre /></section>
}

import type { Produit } from '../data'
import Grille from '../Grille'
import Titre from './Titre'

// Seulement les vraies réductions. Pas de compte à rebours sans date de fin réelle.
export default function Offres({ produits }: { produits: Produit[] }) {
  const promos = produits.filter(p => p.remise)
  if (!promos.length) return null
  return <section><Titre lien="/promotions">Offres en cours</Titre><Grille liste={promos.slice(0, 8)} /></section>
}

// Données de démonstration : elles viendront de Supabase en phase backend.
export const categories = [
  { slug: 'telephones', nom: 'Téléphones', icone: '📱' },
  { slug: 'mode', nom: 'Mode', icone: '👟' },
  { slug: 'maison', nom: 'Maison', icone: '🏠' },
  { slug: 'beaute', nom: 'Beauté', icone: '🧴' },
]
export type Produit = { id: number; nom: string; categorie: string; prix: number; ancienPrix?: number; rupture?: boolean }
export const produits: Produit[] = [
  { id: 1, nom: 'Écouteurs sans fil', categorie: 'telephones', prix: 8500, ancienPrix: 12000 },
  { id: 2, nom: 'Batterie externe 20 000 mAh', categorie: 'telephones', prix: 11000 },
  { id: 3, nom: 'Baskets légères', categorie: 'mode', prix: 15000, ancienPrix: 19000 },
  { id: 4, nom: 'Sac bandoulière', categorie: 'mode', prix: 9000, rupture: true },
  { id: 5, nom: 'Mixeur portable', categorie: 'maison', prix: 10500 },
  { id: 6, nom: 'Lampe solaire', categorie: 'maison', prix: 7000, ancienPrix: 9500 },
  { id: 7, nom: 'Tondeuse rechargeable', categorie: 'beaute', prix: 8000 },
]
export const fcfa = (n: number) => `${n.toLocaleString('fr-FR')} FCFA`

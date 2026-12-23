export const categories = [
  { slug: 'telephones', nom: 'Téléphones', icone: '📱' },
  { slug: 'mode', nom: 'Mode', icone: '👟' },
  { slug: 'maison', nom: 'Maison', icone: '🏠' },
  { slug: 'beaute', nom: 'Beauté', icone: '🧴' },
]
export type Produit = { id: number; nom: string; categorie: string; prix: number; ancienPrix?: number; rupture?: boolean; prixGnf?: number; description?: string; photos?: string[] }
export const fcfa = (n: number) => `${n.toLocaleString('fr-FR')} FCFA`

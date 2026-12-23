import type { Produit } from './data'

// Clé d'une ligne du panier. Sans option, c'est l'identifiant seul : les anciens paniers restent valables.
export const cleLigne = (id: number, taille = '', couleur = '') => (taille || couleur ? `${id}|${taille}|${couleur}` : `${id}`)

export const aDesOptions = (p: Produit) => !!(p.tailles?.length || p.couleurs?.length)
export const options = (taille: string, couleur: string) => [taille, couleur].filter(Boolean).join(', ')

const valide = (choisi: string, proposes: string[] = []) => (proposes.length ? proposes.includes(choisi) : !choisi)

export function lignesPanier(produits: Produit[], panier: Record<string, number>) {
  return Object.entries(panier).flatMap(([cle, quantite]) => {
    const [id, taille = '', couleur = ''] = cle.split('|')
    const p = produits.find(x => String(x.id) === id)
    if (!p) return []
    const motif = p.rupture ? 'En rupture, non commandé'
      : !valide(taille, p.tailles) || !valide(couleur, p.couleurs) ? 'Option à rechoisir sur la fiche, non commandé' : ''
    return [{ cle, p, quantite, taille, couleur, motif }]
  })
}

// Saisie « S, M, L » de l'administration.
export const lireListe = (texte: string) =>
  [...new Set(texte.split(/[,;\n]/).map(t => t.replace(/\|/g, '').trim().slice(0, 30)).filter(Boolean))]

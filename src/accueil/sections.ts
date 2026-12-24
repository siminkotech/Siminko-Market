export const SECTIONS: Record<string, string> = {
  banniere: 'Grande bannière', avantages: 'Avantages', categories: 'Catégories populaires', demande: 'Demande de prix et boutique',
  offres: 'Offres en cours', articles: 'Articles', collections: 'Collections', etapes: 'Comment commander', pourquoi: 'Pourquoi nous', avis: 'Avis clients',
}

// Valeur enregistrée : « banniere,-offres,articles » (le tiret désactive). Une section oubliée reste affichée à la fin.
export function lireSections(valeur = '') {
  const lues = valeur.split(',').map(x => ({ cle: x.replace(/^-/, ''), active: !x.startsWith('-') })).filter((s, i, t) => s.cle in SECTIONS && t.findIndex(y => y.cle === s.cle) === i)
  return [...lues, ...Object.keys(SECTIONS).filter(c => !lues.some(s => s.cle === c)).map(cle => ({ cle, active: true }))]
}

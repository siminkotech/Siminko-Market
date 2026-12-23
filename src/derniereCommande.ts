// Préremplit le suivi avec la dernière commande passée sur cet appareil.
const CLE = 'siminko-derniere-commande'
export function lireDerniere(): { numero: number; tel: string } | null {
  try { return JSON.parse(localStorage.getItem(CLE) ?? 'null') } catch { return null }
}
export function garderDerniere(numero: number, tel: string) {
  try { localStorage.setItem(CLE, JSON.stringify({ numero, tel })) } catch { /* stockage indisponible */ }
}

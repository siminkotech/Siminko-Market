// Même calcul que la base (supabase/devise.sql), pour l'aperçu dans l'administration.
export function lireTaux(valeur: string) {
  const n = Number(valeur.replace(/\D/g, ''))
  return n >= 1000 && n <= 100000 ? n : 0
}
export const enFcfa = (gnf: number, taux: number) => Math.ceil((gnf * 1000) / taux / 5) * 5

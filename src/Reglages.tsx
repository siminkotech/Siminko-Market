import { useState, type FormEvent } from 'react'
import { chargerReglages, useReglages } from './reglagesStore'
import { supabase } from './supabase'

const champs = [['gn', 'Orange Money Guinée'], ['sn', 'Wave Sénégal'], ['ci', 'Wave Côte d’Ivoire'], ['whatsapp', 'WhatsApp, avec indicatif'], ['taux', 'Taux : 1 000 FCFA valent combien de GNF ?']] as const

export default function ReglagesPaiement({ apres }: { apres: () => void }) {
  const reglages = useReglages()
  const [message, setMessage] = useState('')
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const resultats = await Promise.all(champs.map(([cle]) =>
      supabase.from('reglages').update({ valeur: String(f.get(cle)).trim() }).eq('cle', cle).select().single()))
    setMessage(resultats.some(r => r.error) ? 'Échec. Utilisez seulement des chiffres, des espaces et +.' : 'Réglages enregistrés.')
    await chargerReglages()
    apres()
  }
  return (
    <form key={JSON.stringify(reglages)} onSubmit={enregistrer} className="grid gap-2 md:grid-cols-2">
      <h2 className="text-xl font-extrabold md:col-span-2">Paiement et taux de change</h2>
      {champs.map(([cle, nom]) => (
        <label key={cle} className="text-sm">{nom}
          <input name={cle} defaultValue={reglages[cle]} inputMode="tel" className="block w-full rounded-lg border border-ink/20 bg-white px-3 py-2" />
        </label>
      ))}
      <button className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white">Enregistrer les réglages</button><button type="reset" className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700">Annuler</button>
      <p role="status">{message}</p>
    </form>
  )
}

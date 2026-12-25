import { useState, type FormEvent } from 'react'
import { api, TROP } from './api'
import { jetonHumain } from './turnstile'
import { useContenu } from './contenu'

const champ = 'mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3'

export default function Demande() {
  const { contenu } = useContenu()
  const [etat, setEtat] = useState('')
  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>
    setEtat('Envoi…')
    const { data, statut } = await api('demande', { ...d, lien: d.lien.trim(), quantite: Number(d.quantite), humain: await jetonHumain('demande') })
    if (!data) return setEtat(statut === 429 ? TROP : 'La demande n’a pas été envoyée. Vérifiez les champs et réessayez.')
    form.reset()
    setEtat('Demande reçue. Nous vous répondrons avec un prix sur votre numéro.')
  }
  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <h1 className="text-3xl font-extrabold">{contenu.demandeTitre}</h1>
      <p className="mt-2">{contenu.demandeTexte}</p>
      <form onSubmit={envoyer} className="mt-6 grid gap-4 font-semibold">
        <label>Produit souhaité<textarea name="description" required minLength={3} maxLength={1000} rows={4} placeholder="Nom, modèle, couleur, taille…" className={champ} /></label>
        <label>Lien Alibaba ou AliExpress (facultatif)<input name="lien" type="url" pattern="https://.*" maxLength={500} placeholder="https://…" className={champ} /></label>
        <label>Quantité<input name="quantite" type="number" required min={1} max={100000} defaultValue={1} className={champ} /></label>
        <label>Votre nom<input name="nom" required minLength={2} maxLength={80} autoComplete="name" className={champ} /></label>
        <label>Téléphone WhatsApp, avec l’indicatif<input name="telephone" type="tel" required minLength={8} maxLength={20} placeholder="+224…" autoComplete="tel" className={champ} /></label>
        <label>Pays<select name="pays" className={champ}><option>Guinée</option><option>Sénégal</option><option>Côte d’Ivoire</option><option>Autre</option></select></label>
        <button disabled={etat === 'Envoi…'} className="rounded-full bg-indigo py-3 text-lg font-extrabold text-white">Demander un prix</button>
        <p role="status">{etat}</p>
      </form>
      {contenu.whatsappLien.startsWith('https://') && <a href={contenu.whatsappLien} target="_blank" rel="noreferrer" className="font-bold text-indigo underline">Envoyer une photo par WhatsApp</a>}
    </div>
  )
}

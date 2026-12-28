import { api } from './api'
import Champ, { Progression, etapeValide } from './Champ'
import { Link2, Package, Hash, User, Phone } from 'lucide-react'
import { useTurnstile } from './Turnstile'
import { useState, type FormEvent } from 'react'
import { useContenu } from './contenu'

const champ = 'mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3'

export default function Demande() {
  const { contenu } = useContenu()
  const [etat, setEtat] = useState('')
  const verif = useTurnstile()
  const [etape, setEtape] = useState(0)
  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    if (!etapeValide(form, etape)) return
    if (etape < 2) return setEtape(etape + 1)
    if (!verif.jeton) return setEtat('Terminez la vérification anti-robot.')
    const d = new FormData(form)
    const photo = d.get('photo') as File
    if (photo.size > 5 * 1024 * 1024) return setEtat('Photo trop lourde (5 Mo au maximum).')
    d.set('turnstile', verif.jeton)
    setEtat('Envoi…')
    const { data } = await api('demande', d)
    verif.renouveler()
    if (!data) return setEtat('La demande n’a pas été envoyée. Vérifiez les champs et réessayez.')
    form.reset()
    setEtape(0)
    setEtat('Demande reçue. Nous vous répondrons avec un prix sur votre numéro.')
  }
  return (
    <div className="carte mx-auto max-w-2xl">
      <h1 className="text-3xl font-extrabold">{contenu.demandeTitre}</h1>
      <p className="mt-2">{contenu.demandeTexte}</p>
      <ol className="mt-5 grid gap-2 sm:grid-cols-3">
        {['Envoyez la photo ou le lien', 'Recevez votre prix sur WhatsApp', 'Payez, nous achetons et livrons'].map((t, i) => <li key={t} className="rounded-2xl bg-indigo/5 p-3 text-sm font-semibold"><span className="mb-1 grid h-7 w-7 place-items-center rounded-full bg-indigo text-white">{i + 1}</span>{t}</li>)}
      </ol>
      <form onSubmit={envoyer} noValidate className="mt-6">
        <Progression etape={etape} noms={['Produit', 'Détails', 'Contact']} />
        <div data-etape="0" hidden={etape !== 0} className="entree space-y-4">
          <Champ long label="Produit souhaité" icone={Package} name="description" required minLength={3} maxLength={1000} rows={4} placeholder="Nom, modèle, couleur, taille…" />
          <label className="block font-semibold">Photo du produit (facultatif, 5 Mo max)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full" /></label>
        </div>
        <div data-etape="1" hidden={etape !== 1} className="entree space-y-4">
          <Champ label="Lien Alibaba ou AliExpress (facultatif)" icone={Link2} name="lien" type="url" pattern="https://.*" maxLength={500} placeholder="https://…" aide="Il nous aide à trouver le bon article." />
          <Champ label="Quantité" icone={Hash} name="quantite" type="number" required min={1} max={100000} defaultValue={1} />
        </div>
        <div data-etape="2" hidden={etape !== 2} className="entree space-y-4">
          <Champ label="Votre nom" icone={User} name="nom" required minLength={2} maxLength={80} autoComplete="name" placeholder="Prénom et nom" />
          <Champ label="Téléphone WhatsApp" icone={Phone} name="telephone" type="tel" required minLength={8} maxLength={20} autoComplete="tel" placeholder="+224…" aide="Avec l’indicatif du pays." />
          <label className="block font-semibold">Pays<select name="pays" className="mt-1 block w-full"><option>Guinée</option><option>Sénégal</option><option>Côte d’Ivoire</option><option>Autre</option></select></label>
        </div>
        {verif.widget}
        <div className="mt-4 flex gap-2">
          {etape > 0 && <button type="button" className="btn btn-outline" onClick={() => setEtape(etape - 1)}>Retour</button>}
          <button disabled={etat === 'Envoi…'} aria-busy={etat === 'Envoi…'} className="btn btn-plein flex-1">{etape < 2 ? 'Continuer' : 'Demander un prix'}</button>
        </div>
        <p role="status" className="mt-3 font-semibold">{etat}</p>
      </form>
      {contenu.whatsappLien.startsWith('https://') && <a href={contenu.whatsappLien} target="_blank" rel="noreferrer" className="font-bold text-indigo underline">Ou envoyer la photo par WhatsApp</a>}
    </div>
  )
}

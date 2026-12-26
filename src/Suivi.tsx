import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { argent } from './pays'
import { lireDerniere } from './derniereCommande'
import { supabase } from './supabase'
import { options } from './variantes'

type Suivi = { numero: number; statut: string; paiement: string; total: number; devise: string; creee_le: string; lignes: { nom: string; quantite: number; taille: string; couleur: string }[] }

const ETAPES = [['nouvelle', 'Commande reçue'], ['payee', 'Paiement confirmé'], ['preparation', 'En préparation'], ['expedition', 'Expédiée'], ['livree', 'Livrée']]
const champ = 'mt-1 block w-full rounded-lg border border-ink/20 bg-white px-3 py-2'

function Resultat({ c }: { c: Suivi }) {
  // Le paiement et le statut se règlent séparément dans /admin.
  const rang = Math.max(ETAPES.findIndex(e => e[0] === c.statut), c.paiement === 'confirme' ? 1 : 0)
  return (
    <section className="space-y-4 rounded-2xl bg-white p-4">
      <h2 className="text-2xl font-extrabold">Commande n° {c.numero}</h2>
      <p className="text-sm">Passée le {new Date(c.creee_le).toLocaleDateString('fr-FR', { dateStyle: 'long' })}</p>
      {c.statut === 'annulee'
        ? <p className="font-semibold text-red-700">Cette commande est annulée. Si vous avez payé, contactez-nous.</p>
        : <>
            {c.paiement === 'echoue' && <p className="font-semibold text-red-700">Nous n’avons pas retrouvé votre paiement. Contactez-nous avant tout nouveau dépôt.</p>}
            <ol>
              {ETAPES.map(([cle, nom], i) => (
                <li key={cle} aria-current={i === rang ? 'step' : undefined}
                  className={`border-l-4 py-2 pl-3 ${i <= rang ? 'border-sun' : 'border-ink/15 text-ink/60'} ${i === rang ? 'font-semibold' : ''}`}>
                  {nom}
                </li>
              ))}
            </ol>
          </>}
      <ul className="text-sm">
        {c.lignes.map((l, i) => <li key={i}>{l.quantite} × {l.nom}{(l.taille || l.couleur) && ` (${options(l.taille, l.couleur)})`}</li>)}
      </ul>
      <p className="font-semibold">Total : {argent(c.total, c.devise)}</p>
    </section>
  )
}

export default function PageSuivi() {
  const [derniere] = useState(lireDerniere)
  const [commande, setCommande] = useState<Suivi | null>(null)
  const [message, setMessage] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [connecte, setConnecte] = useState<boolean | null>(null)
  useEffect(() => { void supabase.auth.getSession().then(({ data }) => setConnecte(!!data.session)) }, [])

  async function chercher(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setEnvoi(true); setMessage(''); setCommande(null)
    const { data, error } = await supabase.rpc('suivre_commande_code', { p_numero: Number(f.get('numero')), p_code: String(f.get('code')) })
    setEnvoi(false)
    if (error) return setMessage(error.message.includes('Trop') ? 'Trop d’essais avec ce compte. Réessayez dans une heure.' : 'Le suivi est indisponible pour le moment. Réessayez plus tard.')
    if (!data) return setMessage('Aucune commande avec ce numéro et ce code. Vérifiez les deux, ou demandez votre code au vendeur.')
    setCommande(data as Suivi)
  }

  if (connecte === null) return <p role="status">Chargement…</p>
  if (!connecte) return (
    <div className="mx-auto max-w-lg space-y-4 text-center">
      <h1 className="text-3xl font-extrabold">Suivre ma commande</h1>
      <p>Créez un compte ou connectez-vous pour suivre votre commande et écrire au vendeur. Gardez votre numéro de commande et votre code de suivi.</p>
      <Link to="/compte" className="block rounded-lg bg-indigo py-3 font-semibold text-white">Créer un compte ou me connecter</Link>
    </div>
  )

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-extrabold">Suivre ma commande</h1>
      <form onSubmit={chercher} className="space-y-3">
        <label className="block">Numéro de commande
          <input name="numero" type="number" min="1" step="1" required defaultValue={derniere?.numero} className={champ} />
        </label>
        <label className="block">Code secret de suivi
          <input name="code" required minLength={8} maxLength={12} autoComplete="off" autoCapitalize="characters" spellCheck={false} defaultValue={derniere?.code} className={champ} />
        </label>
        <button disabled={envoi} className="w-full rounded-lg bg-indigo py-3 font-semibold text-white disabled:opacity-50">{envoi ? 'Recherche…' : 'Voir ma commande'}</button>
      </form>
      <p role="status">{message}</p>
      {commande && <Resultat c={commande} />}
      <Link to="/compte#discussion" className="block text-center underline">Écrire au vendeur</Link>
    </div>
  )
}

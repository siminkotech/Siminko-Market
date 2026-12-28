import { useTurnstile } from './Turnstile'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import { supabase } from './supabase'
import Fil from './Fil'
import Champ, { Progression, etapeValide } from './Champ'
import { Mail, Lock, User as Personne, Phone, MailCheck } from 'lucide-react'
import ConnexionSociale from './ConnexionSociale'

type Commande = { id: number; code?: string; total: number; devise: string; statut: string; paiement: string; creee_le: string; lignes: { quantite: number; produits: { nom: string } | null }[] }
const STATUTS: Record<string, string> = { nouvelle: 'Nouvelle', payee: 'Payée', preparation: 'En préparation', expedition: 'Expédiée', livree: 'Livrée', annulee: 'Annulée' }
const PAIEMENTS: Record<string, string> = { attente: 'en attente de vérification', confirme: 'confirmé', echoue: 'refusé' }
const champ = 'block w-full rounded-lg border border-ink/20 bg-white px-3 py-2'
const bouton = 'rounded-full bg-indigo px-6 py-2 font-semibold text-white disabled:opacity-50'
const texte = (f: FormData, cle: string) => String(f.get(cle) ?? '').trim()

export default function Compte() {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [mode, setMode] = useState<'connexion' | 'inscription'>('connexion')
  const [commandes, setCommandes] = useState<Commande[] | null>(null)
  const [message, setMessage] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [voir, setVoir] = useState(false)
  const [etape, setEtape] = useState(0)
  const [aVerifier, setAVerifier] = useState('')

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])
  const id = user?.id
  useEffect(() => {
    setCommandes(null)
    if (!id) return
    // Le filtre client_id évite qu'un administrateur voie ici les commandes de tous.
    void supabase.from('commandes').select('id,code,total,devise,statut,paiement,creee_le,lignes(quantite,produits(nom))').eq('client_id', id).order('creee_le', { ascending: false })
      .then(({ data, error }) => { if (error) setMessage('Impossible de charger vos commandes.'); else setCommandes(data as unknown as Commande[]) })
  }, [id])

  const verif = useTurnstile()

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const pas = mode === 'inscription' ? etape : 1
    if (!etapeValide(e.currentTarget, pas)) return
    if (pas === 0) return setEtape(1)
    if (!verif.jeton) return setMessage('Terminez la vérification anti-robot.')
    const f = new FormData(e.currentTarget)
    const email = texte(f, 'email'), password = String(f.get('mdp'))
    setOccupe(true)
    setMessage('')
    if (mode === 'connexion') {
      const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: verif.jeton } })
      if (error) setMessage('Connexion impossible. Vérifiez l’e-mail, le mot de passe et la confirmation de votre adresse.')
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { captchaToken: verif.jeton, data: { nom: texte(f, 'nom'), telephone: texte(f, 'telephone') }, emailRedirectTo: `${location.origin}/compte` } })
      if (error) setMessage('Inscription impossible. Vérifiez vos informations ou réessayez plus tard.')
      else if (!data.session) setAVerifier(email)
    }
    verif.renouveler()
    setOccupe(false)
  }

  async function oublie(form: HTMLFormElement | null) {
    const email = form ? texte(new FormData(form), 'email') : ''
    if (!email) return setMessage('Saisissez d’abord votre e-mail.')
    if (!verif.jeton) return setMessage('Terminez la vérification anti-robot, puis réessayez.')
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/compte`, captchaToken: verif.jeton })
    verif.renouveler()
    setMessage(error ? 'Envoi impossible pour le moment.' : 'Si ce compte existe, un e-mail vient d’être envoyé.')
  }

  async function profil(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const password = String(f.get('mdp') ?? '')
    const { error } = await supabase.auth.updateUser({ data: { nom: texte(f, 'nom'), telephone: texte(f, 'telephone'), adresse: texte(f, 'adresse') }, ...(password ? { password } : {}) })
    setMessage(error ? 'Modification refusée.' : 'Profil enregistré.')
  }

  if (user === undefined) return <p>Chargement…</p>
  if (!user && aVerifier) return (
    <div className="carte entree mx-auto max-w-md text-center">
      <MailCheck aria-hidden size={48} className="mx-auto text-succes" />
      <h1 className="my-2 text-2xl font-extrabold">Vérifiez votre e-mail</h1>
      <p>Ouvrez le lien de confirmation envoyé à <b>{aVerifier}</b>. Regardez aussi dans les courriers indésirables.</p>
      <button className="btn btn-outline mt-4" onClick={() => { setAVerifier(''); setMode('connexion'); setEtape(0) }}>Se connecter</button>
    </div>
  )
  if (!user) return (
    <div className="carte entree mx-auto max-w-md">
      <h1 className="mb-1 text-3xl font-extrabold">{mode === 'connexion' ? 'Connexion' : 'Créer un compte'}</h1>
      <p className="mb-5 text-gris">Suivez vos commandes et écrivez-nous depuis votre compte.</p>
      <ConnexionSociale />
      <form onSubmit={envoyer} noValidate className="mt-3">
        {mode === 'inscription' && <>
          <Progression etape={etape} noms={['Vos coordonnées', 'Vos accès']} />
          <div data-etape="0" hidden={etape !== 0} className="entree space-y-3">
            <Champ label="Nom" icone={Personne} name="nom" required maxLength={80} autoComplete="name" placeholder="Prénom et nom" />
            <Champ label="Téléphone" icone={Phone} name="telephone" type="tel" required maxLength={20} autoComplete="tel" placeholder="+224…" />
          </div>
        </>}
        <div data-etape="1" hidden={mode === 'inscription' && etape !== 1} className="entree space-y-3">
          <Champ label="E-mail" icone={Mail} name="email" type="email" required autoComplete="email" placeholder="vous@exemple.com" />
          <Champ label="Mot de passe" icone={Lock} name="mdp" type={voir ? 'text' : 'password'} required minLength={8} autoComplete={mode === 'connexion' ? 'current-password' : 'new-password'} aide={mode === 'inscription' ? '8 caractères au minimum.' : undefined} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={voir} onChange={e => setVoir(e.target.checked)} />Afficher le mot de passe</label>
        </div>
        {verif.widget}
        <div className="mt-4 flex gap-2">
          {mode === 'inscription' && etape > 0 && <button type="button" className="btn btn-outline" onClick={() => setEtape(0)}>Retour</button>}
          <button disabled={occupe} aria-busy={occupe} className="btn btn-plein flex-1">{mode === 'connexion' ? 'Se connecter' : etape === 0 ? 'Continuer' : 'Créer mon compte'}</button>
        </div>
        {mode === 'connexion' && <button type="button" className="mt-3 block underline" onClick={e => void oublie(e.currentTarget.form)}>Mot de passe oublié</button>}
      </form>
      <p role="status" className="mt-3 font-semibold">{message}</p>
      <button className="mt-3 text-indigo underline" onClick={() => { setMode(mode === 'connexion' ? 'inscription' : 'connexion'); setEtape(0); setMessage('') }}>{mode === 'connexion' ? 'Créer un compte' : 'J’ai déjà un compte'}</button>
    </div>
  )

  return (
    <>
      <h1 className="mb-1 text-3xl font-extrabold">Mon compte</h1>
      <p className="mb-4">{user.email} <button className="ml-3 underline" onClick={() => void supabase.auth.signOut()}>Se déconnecter</button></p>
      <p role="status" className="font-semibold">{message}</p>
      <div className="grid gap-6 md:grid-cols-[1fr_20rem] md:items-start">
        <section>
          <div id="discussion" className="mb-6 rounded-xl bg-white p-4">
            <h2 className="text-xl font-extrabold">Écrire à Siminko Market</h2>
            <p className="mb-2 text-sm">Si le vendeur n’est pas disponible, un message automatique vous prévient et nous sommes alertés.</p>
            <Fil key={user.id} client={user.id} moi="client" />
          </div>
          <p className="mb-3"><Link to="/suivi" className="underline">Suivre ou ajouter une commande passée sans compte</Link></p>
          <h2 className="mb-2 text-xl font-extrabold">Mes commandes</h2>
          {commandes === null ? <p>Chargement…</p> : !commandes.length ? <p>Aucune commande avec ce compte. <Link to="/catalogue" className="underline">Voir la boutique</Link></p> :
            commandes.map(c => (
              <article key={c.id} className="mb-3 rounded-xl bg-white p-4">
                <p className="font-semibold">Commande n° {c.id} du {new Date(c.creee_le).toLocaleDateString('fr-FR')}</p>
                {c.code && <p className="text-sm">Code de suivi : <span className="select-all font-semibold">{c.code}</span></p>}
                <ul>{c.lignes.map((l, i) => <li key={i}>{l.quantite} × {l.produits?.nom ?? 'Article'}</li>)}</ul>
                <p className="font-extrabold">{c.total.toLocaleString('fr-FR')} {c.devise}</p>
                <p>{STATUTS[c.statut] ?? c.statut}, paiement {PAIEMENTS[c.paiement] ?? c.paiement}</p>
              </article>
            ))}
        </section>
        <form key={user.id} onSubmit={profil} className="space-y-3 rounded-xl bg-white p-4">
          <h2 className="text-xl font-extrabold">Mon profil</h2>
          <label className="block">Nom<input name="nom" maxLength={80} defaultValue={String(user.user_metadata.nom ?? user.user_metadata.full_name ?? '')} className={champ} /></label>
          <label className="block">Téléphone<input name="telephone" type="tel" maxLength={20} defaultValue={String(user.user_metadata.telephone ?? '')} className={champ} /></label>
          <label className="block">Adresse de livraison<textarea name="adresse" maxLength={300} defaultValue={String(user.user_metadata.adresse ?? '')} className={champ} /></label>
          <label className="block">Nouveau mot de passe (facultatif)<input name="mdp" type="password" minLength={8} autoComplete="new-password" className={champ} /></label>
          <button className={bouton}>Enregistrer</button>
        </form>
      </div>
    </>
  )
}

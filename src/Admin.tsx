import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { categories, fcfa, type Produit } from './data'

import { supabase, useProduits } from './supabase'

import Commandes from './Commandes'

import ReglagesPaiement from './Reglages'

const champ = 'rounded-lg border border-ink/20 bg-white px-3 py-2'

function Gestion() {
  const { produits: liste, etat, recharger } = useProduits()
  const [message, setMessage] = useState('')
  const [edition, setEdition] = useState<Produit | null>(null)

  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const nom = String(f.get('nom')).trim()
    if (!nom) return
    const p = {
      nom,
      categorie: String(f.get('categorie')),
      prix: Number(f.get('prix')),
      rupture: f.get('rupture') === 'on',
      prix_gnf: Number(f.get('prixGnf')) || null,
      ancien_prix: edition?.ancienPrix && edition.ancienPrix > Number(f.get('prix')) ? edition.ancienPrix : null,
    }
    const table = supabase.from('produits')
    const { error } = await (edition ? table.update(p).eq('id', edition.id).select().single() : table.insert(p))
    setMessage(error ? 'Enregistrement refusé. Vérifiez les champs et reconnectez-vous.' : 'Produit enregistré.')
    if (error) return
    setEdition(null)
    form.reset()
    await recharger()
  }

  async function supprimer(p: Produit) {
    if (!window.confirm(`Supprimer « ${p.nom} » ?`)) return
    const { error } = await supabase.from('produits').delete().eq('id', p.id)
    setMessage(error ? 'Suppression impossible : ce produit figure peut-être dans une commande.' : 'Produit supprimé.')
    if (edition?.id === p.id) setEdition(null)
    await recharger()
  }

  const stats = [
    ['Produits', liste.length],
    ['En rupture', liste.filter(p => p.rupture).length],
    ['Catégories', categories.length],
  ]

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold">Administration</h1>
        <Link to="/" className="underline">Voir la boutique</Link>
      </header>
      <p role="status">{etat || message}</p>
      <button className="underline" onClick={() => supabase.auth.signOut()}>Se déconnecter</button>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map(([nom, v]) => (
          <div key={nom} className="rounded-lg bg-white p-3">
            <dt className="text-sm">{nom}</dt><dd className="text-2xl font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <form key={edition?.id ?? 'nouveau'} onSubmit={enregistrer} className="grid gap-2 md:grid-cols-3">
        <h2 className="text-xl font-extrabold md:col-span-3">{edition ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
        <input name="nom" required aria-label="Nom" placeholder="Nom" defaultValue={edition?.nom} className={champ} />
        <input name="prix" type="number" min="1" step="1" required aria-label="Prix en FCFA" placeholder="Prix en FCFA" defaultValue={edition?.prix} className={champ} />
        <input name="prixGnf" type="number" min="1" step="1" aria-label="Prix en GNF (Guinée)" placeholder="Prix en GNF (Guinée)" defaultValue={edition?.prixGnf} className={champ} />
        <select name="categorie" aria-label="Catégorie" defaultValue={edition?.categorie} className={champ}>
          {categories.map(c => <option key={c.slug} value={c.slug}>{c.nom}</option>)}
        </select>
        <label className="flex items-center gap-2"><input name="rupture" type="checkbox" defaultChecked={edition?.rupture} />En rupture de stock</label>
        <button className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white">{edition ? 'Enregistrer' : 'Ajouter'}</button>
        {edition && <button type="button" className="underline" onClick={() => setEdition(null)}>Annuler</button>}
      </form>
      <ul className="divide-y divide-ink/10 rounded-lg bg-white">
        {liste.map(p => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <span className="flex-1">{p.nom}<span className="block text-sm">{fcfa(p.prix)}{p.prixGnf ? `, ${p.prixGnf.toLocaleString('fr-FR')} GNF` : ', pas de prix GNF'}{p.rupture && ' (rupture)'}</span></span>
            <button className="underline" onClick={() => setEdition(p)}>Modifier</button>
            <button className="text-red-700 underline" onClick={() => supprimer(p)}>Supprimer</button>
          </li>
        ))}
      </ul>
      <ReglagesPaiement />
      <Commandes />
    </main>
  )
}

export default function Admin() {
  const [acces, setAcces] = useState<'attente' | 'anonyme' | 'refuse' | 'admin'>('attente')
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) return setAcces('anonyme')
      // Différé : ne pas appeler Supabase directement dans ce rappel.
      setTimeout(async () => {
        const { data: ok } = await supabase.rpc('est_admin')
        setAcces(ok ? 'admin' : 'refuse')
      })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function connexion(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('mdp')) })
    setErreur(error ? 'Connexion refusée. Vérifiez l’e-mail et le mot de passe.' : '')
  }

  if (acces === 'admin') return <Gestion />
  if (acces === 'attente') return <p className="p-4">Vérification…</p>
  if (acces === 'refuse') return <p className="p-4">Ce compte n’est pas administrateur. <button className="underline" onClick={() => supabase.auth.signOut()}>Se déconnecter</button></p>
  return (
    <form onSubmit={connexion} className="mx-auto grid max-w-sm gap-3 p-4">
      <h1 className="text-2xl font-extrabold">Connexion administrateur</h1>
      <input name="email" type="email" required aria-label="E-mail" placeholder="E-mail" autoComplete="username" className={champ} />
      <input name="mdp" type="password" required aria-label="Mot de passe" placeholder="Mot de passe" autoComplete="current-password" className={champ} />
      <button className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white">Se connecter</button>
      <p role="alert">{erreur}</p>
    </form>
  )
}

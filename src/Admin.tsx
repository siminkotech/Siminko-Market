import { useTurnstile } from './Turnstile'
import { useEffect, useState, type FormEvent } from 'react'
import Messages from './Messages'
import Tableau, { Cadre, type Vue } from './Tableau'
import { categories, fcfa, type Produit } from './data'

import { supabase, useProduits } from './supabase'

import Commandes from './Commandes'
import Demandes from './Demandes'
import EditeurSections from './accueil/EditeurSections'
import { EditeurContenu } from './contenu'
import Modules from './Modules'
import { envoyerPhotos, supprimerPhotos, urlPhoto } from './photos'

import ChampsFournisseur from './ChampsFournisseur'
import { complet, cout, detecter, FOURNISSEURS, useSources } from './sources'
import { enFcfa, lireTaux } from './devise'
import { lireListe, options } from './variantes'
import { useReglages } from './reglagesStore'
import ReglagesPaiement from './Reglages'

const champ = 'rounded-lg border border-ink/20 bg-white px-3 py-2'

function Gestion() {
  const { produits: liste, etat, recharger } = useProduits()
  const [message, setMessage] = useState('')
  const [vue, setVue] = useState<Vue>('tableau')
  const [edition, setEdition] = useState<Produit | null>(null)
  const [retirees, setRetirees] = useState<string[]>([])
  const [envoi, setEnvoi] = useState(false)
  const { sources, erreur: erreurSources, recharger: rechargerSources } = useSources()
  const taux = lireTaux(useReglages().taux)
  const [numero, setNumero] = useState(0)
  const [prixGnf, setPrixGnf] = useState(0)
  const dernierTaux = Object.values(sources ?? {}).filter(s => s.taux).at(-1)?.taux ?? 0
  const gardees = (edition?.photos ?? []).filter(c => !retirees.includes(c))
  const editer = (p: Produit | null) => { setEdition(p); setRetirees([]); setMessage(''); setPrixGnf(p?.prixGnf ?? 0); setNumero(n => n + 1); if (p) window.scrollTo(0, 0) }

  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const nom = String(f.get('nom')).trim()
    if (!nom) return
    const fichiers = (f.getAll('photos') as File[]).filter(x => x.size)
    if (gardees.length + fichiers.length > 4) return setMessage('4 photos maximum par produit.')
    const tailles = lireListe(String(f.get('tailles')))
    const couleurs = lireListe(String(f.get('couleurs')))
    if (tailles.length > 10 || couleurs.length > 10) return setMessage('10 tailles et 10 couleurs maximum.')
    // Sans lien, la fiche fournisseur n'est pas enregistrée : ne rien perdre en silence.
    if (sources && !String(f.get('lien') ?? '').trim() && (String(f.get('contact') ?? '').trim() || f.get('fournisseur_id') || ['achat_usd', 'frais_gnf', 'douane_gnf', 'taxes_gnf', 'livraison_gnf'].some(c => Number(f.get(c)) > 0)))
      return setMessage('Ajoutez le lien de l’article chez le fournisseur, sinon ses informations ne sont pas enregistrées.')
    setEnvoi(true)
    let nouvelles: string[]
    try { nouvelles = await envoyerPhotos(fichiers) }
    catch { setEnvoi(false); return setMessage('Envoi des photos impossible. Utilisez des images JPG ou PNG et vérifiez que photos.sql a été exécuté.') }
    const p = {
      nom,
      description: String(f.get('description')).trim(),
      photos: [...gardees, ...nouvelles],
      delai: String(f.get('delai')).trim(),
      categorie: String(f.get('categorie')),
      prix: taux ? enFcfa(Number(f.get('prixGnf')), taux) : Number(f.get('prix')),
      rupture: f.get('rupture') === 'on',
      tailles,
      couleurs,
      prix_gnf: Number(f.get('prixGnf')) || null,
      ancien_prix: edition?.ancienPrix && edition.ancienPrix > Number(f.get('prix') ?? 0) ? edition.ancienPrix : null,
    }
    const table = supabase.from('produits')
    const { data, error } = await (edition ? table.update(p).eq('id', edition.id).select().single() : table.insert(p).select().single())
    setMessage(error ? 'Enregistrement refusé. Vérifiez les champs, reconnectez-vous et vérifiez que variantes.sql a été exécuté.' : 'Produit enregistré.')
    setEnvoi(false)
    if (error) return void supprimerPhotos(nouvelles)
    await supprimerPhotos(retirees)
    const lien = String(f.get('lien') ?? '')
    let echec = null
    if (sources && lien) {
      echec = (await supabase.from('sources').upsert({
        produit_id: data.id, fournisseur: detecter(lien), lien, contact: String(f.get('contact')).trim(),
        achat_usd: Number(f.get('achat_usd')),
        douane_gnf: f.get('douane_gnf') ? Number(f.get('douane_gnf')) : null, taxes_gnf: f.get('taxes_gnf') ? Number(f.get('taxes_gnf')) : null, livraison_gnf: f.get('livraison_gnf') ? Number(f.get('livraison_gnf')) : null, taux: Number(f.get('taux')), frais_gnf: Number(f.get('frais_gnf')),
        // Champ absent tant que fournisseurs.sql n’est pas exécuté.
        ...(f.has('fournisseur_id') ? { fournisseur_id: Number(f.get('fournisseur_id')) || null } : {}),
      })).error
    } else if (sources?.[data.id]) {
      echec = (await supabase.from('sources').delete().eq('produit_id', data.id)).error
    }
    await Promise.all([recharger(), rechargerSources()])
    if (echec) {
      // On reste sur ce produit, pour ne pas le créer une seconde fois.
      editer({ ...data, prixGnf: data.prix_gnf ?? undefined, ancienPrix: data.ancien_prix ?? undefined })
      return setMessage('Produit enregistré, mais pas le fournisseur. Vérifiez le lien et enregistrez à nouveau.')
    }
    editer(null)
    setMessage('Produit enregistré.')
  }

  async function supprimer(p: Produit) {
    if (!window.confirm(`Supprimer « ${p.nom} » ?`)) return
    const { error } = await supabase.from('produits').delete().eq('id', p.id)
    setMessage(error ? 'Suppression impossible : ce produit figure peut-être dans une commande.' : 'Produit supprimé.')
    if (!error) await supprimerPhotos(p.photos ?? [])
    if (edition?.id === p.id) editer(null)
    await recharger()
  }

  return (
    <Cadre vue={vue} aller={setVue} produits={liste}>
      {(vue === 'tableau' || vue === 'ventes') && <Tableau vue={vue} produits={liste} sources={sources} aller={setVue} />}
      <main className="mx-auto max-w-6xl space-y-6" hidden={vue === 'tableau' || vue === 'ventes'}>
      <p role="status">{etat || message}</p>
      {erreurSources && <p role="alert" className="text-red-700">{erreurSources}</p>}
      <div className="space-y-6" hidden={vue !== 'produits'}>
      <form key={`${numero}-${sources ? 1 : 0}`} onSubmit={enregistrer} className="grid gap-2 md:grid-cols-3">
        <h2 className="text-xl font-extrabold md:col-span-3">{edition ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
        <input name="nom" required aria-label="Nom" placeholder="Nom" defaultValue={edition?.nom} className={champ} />
        <input name="prixGnf" type="number" min="1" step="1" required aria-label="Prix de vente en GNF" placeholder="Prix de vente en GNF" defaultValue={edition?.prixGnf} onChange={e => setPrixGnf(Number(e.target.value))} className={champ} />
        {taux
          ? <p className={champ} aria-live="polite">{prixGnf ? `Soit ${fcfa(enFcfa(prixGnf, taux))}` : 'Prix en FCFA : calculé automatiquement'}</p>
          : <input name="prix" type="number" min="1" step="1" required aria-label="Prix en FCFA" placeholder="Prix en FCFA (ou réglez le taux plus bas)" defaultValue={edition?.prix} className={champ} />}
        <select name="categorie" aria-label="Catégorie" defaultValue={edition?.categorie} className={champ}>
          {categories.map(c => <option key={c.slug} value={c.slug}>{c.nom}</option>)}
        </select>
        <label className="flex items-center gap-2"><input name="rupture" type="checkbox" defaultChecked={edition?.rupture} />En rupture de stock</label>
        <textarea name="description" maxLength={2000} rows={4} aria-label="Description" placeholder="Description (matière, contenu de la boîte…)" defaultValue={edition?.description} className={`${champ} md:col-span-3`} />
        <label className="text-sm md:col-span-3">Tailles, séparées par des virgules (laisser vide s’il n’y en a pas)
          <input name="tailles" placeholder="S, M, L, XL" defaultValue={edition?.tailles?.join(', ')} className={`${champ} block w-full text-base`} />
        </label>
        <label className="text-sm md:col-span-3">Couleurs, séparées par des virgules
          <input name="couleurs" placeholder="Noir, Blanc, Bleu" defaultValue={edition?.couleurs?.join(', ')} className={`${champ} block w-full text-base`} />
        </label>
        <input name="delai" maxLength={60} aria-label="Délai de livraison" placeholder="Délai de livraison (ex. : 15 à 25 jours)" defaultValue={edition?.delai} className={`${champ} md:col-span-3`} />
        <ChampsFournisseur source={edition ? sources?.[edition.id] : undefined} taux={dernierTaux} prixGnf={prixGnf} />
        {gardees.length > 0 && (
          <ul className="flex flex-wrap gap-2 md:col-span-3">
            {gardees.map(c => (
              <li key={c} className="text-center text-sm">
                <img src={urlPhoto(c)} alt="" className="h-20 w-20 rounded-lg bg-white object-cover" />
                <button type="button" className="text-red-700 underline" onClick={() => setRetirees(r => [...r, c])}>Retirer</button>
              </li>
            ))}
          </ul>
        )}
        <label className="text-sm md:col-span-3">Photos (4 maximum, la première s’affiche dans la boutique)
          <input name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" className={`${champ} block w-full`} />
        </label>
        <button disabled={envoi} className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white disabled:opacity-50">{envoi ? 'Enregistrement…' : edition ? 'Enregistrer' : 'Ajouter'}</button>
        <button type="button" className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold" onClick={() => editer(null)}>Annuler</button>
      </form>
      <ul className="divide-y divide-ink/10 rounded-lg bg-white">
        {liste.map(p => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            {p.photos?.[0] && <img src={urlPhoto(p.photos[0])} alt="" loading="lazy" className="h-14 w-14 rounded-lg object-contain" />}
            <span className="flex-1">{p.nom}<span className="montant block text-sm">{p.prixGnf ? `${fcfa(p.prix)}, ${p.prixGnf.toLocaleString('fr-FR')} GNF` : 'Prix à saisir'}{p.rupture && ' (rupture)'}</span>
              {(p.tailles?.length || p.couleurs?.length) ? <span className="block text-sm">{options(p.tailles?.join(' / ') ?? '', p.couleurs?.join(' / ') ?? '')}</span> : null}
              {sources?.[p.id] && <span className="block text-sm">
                <a href={sources[p.id].lien} target="_blank" rel="noreferrer" className="underline">{FOURNISSEURS[sources[p.id].fournisseur]}</a>
                {!complet(sources[p.id]) ? ', coût incomplet' : p.prixGnf ? `, marge ${(p.prixGnf - cout(sources[p.id])).toLocaleString('fr-FR')} GNF` : ''}
              </span>}
            </span>
            <button className="underline" onClick={() => editer(p)}>Modifier</button>
            <button className="text-red-700 underline" onClick={() => supprimer(p)}>Supprimer</button>
          </li>
        ))}
      </ul>
      </div>
      <div hidden={vue !== 'reglages'}><ReglagesPaiement apres={() => void recharger()} />{vue === 'reglages' && <><EditeurSections /><EditeurContenu /></>}</div>
      {vue === 'commandes' && <><Demandes /><Commandes /></>}
      {vue === 'messages' && <Messages />}
      <Modules vue={vue} produits={liste} sources={sources} recharger={recharger} />
      </main>
    </Cadre>
  )
}

export default function Admin() {
  const [acces, setAcces] = useState<'attente' | 'anonyme' | 'refuse' | 'admin'>('attente')
  const [erreur, setErreur] = useState('')
  const verif = useTurnstile()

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
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('mdp')), options: { captchaToken: verif.jeton } })
    verif.renouveler()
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
      {verif.widget}
      <button disabled={!verif.jeton} className="rounded-lg bg-indigo px-4 py-2 font-semibold text-white disabled:opacity-60">Se connecter</button>
      <p role="alert">{erreur}</p>
    </form>
  )
}

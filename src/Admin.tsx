import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { categories, produits, fcfa, type Produit } from './data'

const champ = 'rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Admin() {
  // Copie locale : rien n'est enregistré tant qu'il n'y a pas de backend.
  const [liste, setListe] = useState<Produit[]>(() => [...produits])
  const [edition, setEdition] = useState<Produit | null>(null)

  function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const nom = String(f.get('nom')).trim()
    if (!nom) return
    const p: Produit = {
      ...edition,
      id: edition?.id ?? Math.max(0, ...liste.map(x => x.id)) + 1,
      nom,
      categorie: String(f.get('categorie')),
      prix: Number(f.get('prix')),
      rupture: f.get('rupture') === 'on',
    }
    setListe(edition ? liste.map(x => (x.id === p.id ? p : x)) : [...liste, p])
    setEdition(null)
    form.reset()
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
      <p className="rounded-lg bg-sun p-3 text-sm">Démonstration : les changements disparaissent quand vous quittez ou actualisez la page.</p>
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
            <span className="flex-1">{p.nom}<span className="block text-sm">{fcfa(p.prix)}{p.rupture && ' (rupture)'}</span></span>
            <button className="underline" onClick={() => setEdition(p)}>Modifier</button>
            <button className="text-red-700 underline" onClick={() => {
              setListe(liste.filter(x => x.id !== p.id))
              if (edition?.id === p.id) setEdition(null)
            }}>Supprimer</button>
          </li>
        ))}
      </ul>
    </main>
  )
}

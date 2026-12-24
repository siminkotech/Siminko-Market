import { useEffect, useState, type FormEvent } from 'react'
import { categories, type Produit } from './data'
import { supabase } from './supabase'

// La liste partagée est mise à jour sur place. Sans la table, les catégories d’origine restent.
export async function chargerCategories() {
  const { data, error } = await supabase.from('categories').select('slug,nom,icone').order('nom')
  if (!error && data.length) categories.splice(0, categories.length, ...data)
  return !error
}

const bouton = 'rounded-lg bg-[#6C2BD9] px-4 py-2 font-semibold text-white'

export default function EditeurCategories({ produits }: { produits: Produit[] }) {
  const [pret, setPret] = useState<boolean | null>(null)
  const [message, setMessage] = useState('')
  useEffect(() => { void chargerCategories().then(setPret) }, [])

  async function appliquer(requete: PromiseLike<{ error: { code?: string } | null }>) {
    const { error } = await requete
    setMessage(!error ? 'Enregistré ✓' : error.code === '23505' ? 'Cette catégorie existe déjà.' : error.code === '23503' ? 'Déplacez d’abord les produits de cette catégorie.' : 'Modification refusée.')
    await chargerCategories()
    return !error
  }
  const lire = (form: HTMLFormElement) => { const f = new FormData(form); return { nom: String(f.get('nom')).trim(), icone: String(f.get('icone')).trim() || '📦' } }
  async function ajouter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const v = lire(form)
    const slug = v.nom.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
    if (!slug) return setMessage('Saisissez un nom avec des lettres ou des chiffres.')
    if (await appliquer(supabase.from('categories').insert({ slug, ...v }).select().single())) form.reset()
  }

  if (pret === null) return <p>Chargement…</p>
  if (!pret) return <p role="alert">Pour modifier les catégories, exécutez supabase/categories.sql dans Supabase, puis actualisez.</p>
  const champs = (nom = '', icone = '') => <><input name="icone" aria-label="Icône" placeholder="📦" maxLength={8} defaultValue={icone} className="w-20" /><input name="nom" aria-label="Nom de la catégorie" placeholder="Nom de la catégorie" required maxLength={40} defaultValue={nom} className="min-w-0 flex-1" /></>
  return (
    <div className="space-y-3">
      <p role="status" className="font-semibold text-[#6C2BD9]">{message}</p>
      {categories.map(c => {
        const n = produits.filter(p => p.categorie === c.slug).length
        return (
          <form key={`${c.slug}-${c.nom}-${c.icone}`} className="flex flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); void appliquer(supabase.from('categories').update(lire(e.currentTarget)).eq('slug', c.slug).select().single()) }}>
            {champs(c.nom, c.icone)}<span className="w-24">{n} produit(s)</span>
            <button className={bouton}>Enregistrer</button><button type="reset" className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700">Annuler</button>
            <button type="button" className="text-red-700 underline" onClick={() => { if (n) setMessage('Déplacez d’abord les produits de cette catégorie.'); else if (window.confirm(`Supprimer « ${c.nom} » ?`)) void appliquer(supabase.from('categories').delete().eq('slug', c.slug).select().single()) }}>Supprimer</button>
          </form>
        )
      })}
      <form onSubmit={ajouter} className="flex flex-wrap gap-2 border-t pt-3">{champs()}<button className={bouton}>Ajouter</button></form>
    </div>
  )
}

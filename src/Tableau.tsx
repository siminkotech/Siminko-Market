import { useEffect, useState, type ReactNode } from 'react'
import { Bell, FolderCog, House, LogOut, Menu, Package, Search, ShoppingCart, Users, Wallet, ChartColumn } from 'lucide-react'
import type { Produit } from './data'
import { urlPhoto } from './photos'
import { cout, type Source } from './sources'
import { supabase } from './supabase'

export type Vue = 'tableau' | 'commandes' | 'produits' | 'reglages'
type Cmd = { id: number; nom: string; telephone: string; total: number; devise: string; statut: string; paiement: string; creee_le: string; lignes: { produit_id: number; quantite: number; prix_unitaire: number }[] }

const MENU = [['tableau', 'Tableau de bord', House], ['commandes', 'Commandes', ShoppingCart], ['produits', 'Produits', Package], ['reglages', 'Paiements & taux', Wallet]] as const
const STATUTS: Record<string, [string, string]> = { nouvelle: ['Nouvelle', 'bg-blue-100 text-blue-800'], payee: ['Payée', 'bg-violet-100 text-violet-800'], preparation: ['En préparation', 'bg-amber-100 text-amber-800'], expedition: ['Expédiée', 'bg-emerald-100 text-emerald-800'], livree: ['Livrée', 'bg-green-100 text-green-800'], annulee: ['Annulée', 'bg-red-100 text-red-800'] }
const nb = (n: number) => n.toLocaleString('fr-FR')
const jour = (d: Date) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
const carte = 'min-w-0 rounded-xl border border-[#E8E7F3] bg-white p-3'

export function Cadre({ vue, aller, produits, children }: { vue: Vue; aller: (v: Vue) => void; produits: Produit[]; children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false)
  const [q, setQ] = useState('')
  const [trouves, setTrouves] = useState<Cmd[]>([])
  const [nouvelles, setNouvelles] = useState(0)
  useEffect(() => {
    void supabase.from('commandes').select('id', { count: 'exact', head: true }).eq('statut', 'nouvelle').then(r => setNouvelles(r.count ?? 0))
    const touche = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); document.getElementById('recherche')?.focus() }
      if (e.key === 'Escape') { setQ(''); setOuvert(false) }
    }
    addEventListener('keydown', touche)
    return () => removeEventListener('keydown', touche)
  }, [vue])
  const s = q.trim().toLowerCase()
  useEffect(() => {
    const t = s.replace(/[^\p{L}\p{N} +-]/gu, '')
    if (t.length < 2) return setTrouves([])
    const id = setTimeout(async () => {
      const { data } = await supabase.from('commandes').select('id,nom,telephone').or(`nom.ilike.%${t}%,telephone.ilike.%${t}%${/^\d+$/.test(t) ? `,id.eq.${t.slice(0, 15)}` : ''}`).limit(5)
      setTrouves((data ?? []) as Cmd[])
    }, 250)
    return () => clearTimeout(id)
  }, [s])
  const va = (v: Vue) => { aller(v); setOuvert(false); setQ('') }
  return (
    <div className="min-h-screen bg-[#F8F9FD] text-[13px] lg:pl-60">
      {ouvert && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOuvert(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col gap-1 overflow-y-auto bg-[#0A102F] p-3 text-white ${ouvert ? '' : 'max-lg:hidden'}`}>
        <img src="/logo-siminko.png" alt="Siminko Market" className="rounded-lg bg-white p-2" />
        <p className="mb-2 text-center text-xs font-bold tracking-widest text-[#A78BFA]">ADMIN PRO</p>
        {MENU.map(([v, nom, I]) => (
          <button key={v} onClick={() => va(v)} aria-current={vue === v ? 'page' : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition ${vue === v ? 'bg-gradient-to-r from-[#6C2BD9] to-[#8150F5] font-semibold' : 'hover:bg-white/10'}`}>
            <I size={18} />{nom}{v === 'commandes' && nouvelles > 0 && <span className="ml-auto rounded-full bg-[#6C2BD9] px-2 text-xs">{nouvelles}</span>}
          </button>
        ))}
        <a href="/" className="mt-auto flex gap-3 px-3 py-2"><FolderCog size={18} />Voir la boutique</a>
        <button onClick={() => supabase.auth.signOut()} className="flex gap-3 px-3 py-2"><LogOut size={18} />Se déconnecter</button>
      </aside>
      <header className="sticky top-0 z-10 flex h-[72px] items-center gap-3 border-b border-[#E8E7F3] bg-white px-4">
        <button className="lg:hidden" aria-label="Menu" onClick={() => setOuvert(true)}><Menu /></button>
        <div className="relative max-w-xl flex-1">
          <Search size={16} className="absolute left-3 top-3 text-slate-500" />
          <input id="recherche" value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher une commande, un produit, un client... (Ctrl + K)" className="w-full rounded-lg bg-[#F8F9FD] py-2.5 pl-9 pr-3" />
          {s.length > 1 && (
            <div className="absolute inset-x-0 top-12 rounded-lg border bg-white p-2 shadow-lg">
              <p className="font-bold">Produits</p>
              {produits.filter(p => p.nom.toLowerCase().includes(s)).slice(0, 5).map(p => <button key={p.id} className="block w-full py-1 text-left" onClick={() => va('produits')}>{p.nom}</button>)}
              <p className="font-bold">Commandes et clients</p>
              {trouves.map(c => <button key={c.id} className="block w-full py-1 text-left" onClick={() => va('commandes')}>N° {c.id}, {c.nom}, {c.telephone}</button>)}
            </div>
          )}
        </div>
        <button className="relative ml-auto" aria-label={`${nouvelles} nouvelles commandes`} onClick={() => va('commandes')}><Bell />{nouvelles > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-[#EF4444] px-1.5 text-[10px] text-white">{nouvelles}</span>}</button>
      </header>
      <div className="p-3">{children}</div>
      <footer className="px-4 pb-3 text-xs text-slate-500">SIMINKO MARKET © {new Date().getFullYear()}. Tous droits réservés.</footer>
    </div>
  )
}

const Courbe = ({ v, c, h = 'h-8' }: { v: number[]; c: string; h?: string }) => {
  const max = Math.max(...v, 1)
  const pts = v.map((y, i) => `${(i / Math.max(v.length - 1, 1)) * 100},${38 - (y / max) * 34}`).join(' ')
  return <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={`w-full ${h}`} aria-hidden><polygon points={`0,40 ${pts} 100,40`} fill={c} opacity=".12" /><polyline points={pts} fill="none" stroke={c} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
}

export default function Tableau({ produits, sources, aller }: { produits: Produit[]; sources: Record<number, Source> | null; aller: (v: Vue) => void }) {
  const [cmds, setCmds] = useState<Cmd[] | null>(null)
  const [erreur, setErreur] = useState('')
  const [jours, setJours] = useState(7)
  const [devise, setDevise] = useState('GNF')
  useEffect(() => {
    void (async () => {
      const tout: Cmd[] = []
      for (let i = 0; ; i += 1000) {
        const { data, error } = await supabase.from('commandes').select('id,nom,telephone,total,devise,statut,paiement,creee_le,lignes(produit_id,quantite,prix_unitaire)').order('id', { ascending: false }).range(i, i + 999)
        if (error) return setErreur('Impossible de charger les statistiques. Actualisez la page.')
        tout.push(...(data as Cmd[]))
        if (data.length < 1000) break
      }
      setCmds(tout)
    })()
  }, [])
  if (!cmds) return <p role="status" className={`${carte} ${erreur ? 'text-red-700' : 'animate-pulse'}`}>{erreur || 'Chargement du tableau de bord…'}</p>

  const debut = (recul: number) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - recul); return d }
  const periode = cmds.filter(c => new Date(c.creee_le) >= debut(jours - 1))
  const avant = cmds.filter(c => new Date(c.creee_le) >= debut(2 * jours - 1) && new Date(c.creee_le) < debut(jours - 1))
  const payee = (c: Cmd) => c.paiement === 'confirme' && c.statut !== 'annulee' && c.devise === devise
  const somme = (l: Cmd[]) => l.filter(payee).reduce((t, c) => t + c.total, 0)
  const serie = (f: (l: Cmd[]) => number) => Array.from({ length: jours }, (_, i) => f(periode.filter(c => new Date(c.creee_le).toDateString() === debut(jours - 1 - i).toDateString())))
  const evol = (a: number, b: number) => b ? `${a >= b ? '+' : ''}${(((a - b) / b) * 100).toFixed(1)} % vs période précédente` : 'Pas de comparaison possible'
  const clients = (l: Cmd[]) => new Set(l.map(c => c.telephone.replace(/\D/g, ''))).size

  // Bénéfice : uniquement les ventes en GNF, avec le coût fournisseur enregistré aujourd'hui.
  let benefice = 0, sansCout = 0
  const gains = (l: Cmd) => l.lignes.reduce((t, x) => { const s = sources?.[x.produit_id]; return s && cout(s) > 0 ? t + (x.prix_unitaire - cout(s)) * x.quantite : t }, 0)
  for (const c of periode.filter(payee)) for (const x of c.lignes) { const s = sources?.[x.produit_id]; if (!s || !cout(s)) sansCout += x.quantite }
  if (devise === 'GNF') benefice = periode.filter(payee).reduce((t, c) => t + gains(c), 0)

  const ventes = new Map<number, number>()
  for (const c of periode.filter(c => c.paiement === 'confirme' && c.statut !== 'annulee')) for (const x of c.lignes) ventes.set(x.produit_id, (ventes.get(x.produit_id) ?? 0) + x.quantite)
  const unites = [...ventes.values()].reduce((a, b) => a + b, 0)
  const top = [...ventes].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const courbe = serie(somme)
  const rupture = produits.filter(p => p.rupture)

  const stats = [
    ['Chiffre d’affaires', `${nb(somme(periode))} ${devise}`, evol(somme(periode), somme(avant)), courbe, '#6C2BD9', Wallet],
    ['Commandes', nb(periode.length), evol(periode.length, avant.length), serie(l => l.length), '#3B82F6', ShoppingCart],
    ['Clients ayant commandé', nb(clients(periode)), evol(clients(periode), clients(avant)), serie(clients), '#10B981', Users],
    ['Bénéfice estimé', devise === 'GNF' && sources ? `${nb(benefice)} GNF` : '—', devise !== 'GNF' ? 'Calculé sur les ventes GNF seulement' : sansCout ? `Coût manquant : ${sansCout} article(s) exclu(s)` : 'Coûts fournisseurs actuels', serie(l => devise === 'GNF' ? l.filter(payee).reduce((t, c) => t + gains(c), 0) : 0), '#F59E0B', ChartColumn],
  ] as const
  const titre = (t: string, v?: Vue) => <div className="mb-2 flex justify-between"><h2 className="text-[15px] font-bold">{t}</h2>{v && <button className="text-xs font-semibold text-[#6C2BD9]" onClick={() => aller(v)}>Voir tout →</button>}</div>
  const champ = 'rounded-lg border border-[#E8E7F3] bg-white px-2 py-1 text-[#0A102F]'

  return (
    <main className="space-y-3 text-[#0A102F]">
      <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[linear-gradient(110deg,#0A102F,#6C2BD9,#8150F5)] px-6 py-5 text-white">
        <div><h1 className="text-2xl font-bold">Bonjour 👋</h1><p>Voici un aperçu de votre boutique aujourd’hui.</p></div>
        <div className="flex gap-2">
          <select aria-label="Période" value={jours} onChange={e => setJours(Number(e.target.value))} className={champ}>{[7, 30, 90].map(n => <option key={n} value={n}>{n} derniers jours</option>)}</select>
          <select aria-label="Devise" value={devise} onChange={e => setDevise(e.target.value)} className={champ}><option>GNF</option><option>FCFA</option></select>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([nom, val, note, v, c, I]) => <section key={nom} className={carte}><p className="flex items-center gap-2 font-semibold"><I size={32} color={c} className="rounded-full bg-[#F8F9FD] p-1.5" />{nom}</p><p className="text-2xl font-bold">{val}</p><p className="text-[11px] text-slate-500">{note}</p><Courbe v={v} c={c} /></section>)}
      </div>
      <div className="grid gap-3 xl:grid-cols-[2fr_1.4fr_.9fr]">
        <section className={carte}>{titre('Évolution des ventes')}
          <p className="text-right text-[11px] text-slate-500">max. {nb(Math.max(...courbe))} {devise}</p>
          <div className="relative"><Courbe v={courbe} c="#6C2BD9" h="h-48" /><div className="absolute inset-0 flex">{courbe.map((m, i) => <span key={i} title={`${jour(debut(jours - 1 - i))} : ${nb(m)} ${devise}`} className="flex-1 hover:bg-[#6C2BD9]/10" />)}</div></div>
          <p className="flex justify-between text-[11px] text-slate-500"><span>{jour(debut(jours - 1))}</span><span>{jour(debut(0))}</span></p>
        </section>
        <section className={carte}>{titre('Produits les plus vendus', 'produits')}
          {!top.length && <p>Aucune vente confirmée sur la période.</p>}
          {top.map(([id, n], i) => { const p = produits.find(p => p.id === id); return <div key={id} className="flex items-center gap-2 py-1"><b>{i + 1}</b>{p?.photos?.[0] ? <img src={urlPhoto(p.photos[0])} alt="" className="size-9 rounded object-cover" /> : <Package className="size-9 p-2" />}<div className="min-w-0 flex-1"><p className="truncate font-semibold">{p?.nom ?? 'Produit supprimé'}</p><p className="text-[11px]">{n} vente(s)</p><div className="h-1 rounded bg-[#6C2BD9]" style={{ width: `${(n / unites) * 100}%` }} /></div><b>{Math.round((n / unites) * 100)} %</b></div> })}
        </section>
        <section className="rounded-xl bg-gradient-to-br from-[#0A102F] to-[#6C2BD9] p-4 text-white"><h2 className="font-bold">Performance globale</h2><p className="my-2 text-3xl font-bold">{somme(avant) ? `${(((somme(periode) - somme(avant)) / somme(avant)) * 100).toFixed(1)} %` : '—'}</p><p className="text-xs">{somme(avant) ? 'du chiffre d’affaires, par rapport à la période précédente' : 'Données insuffisantes pour comparer'}</p><Courbe v={courbe} c="#A78BFA" h="h-20" /></section>
      </div>
      <div className="grid gap-3 xl:grid-cols-[1fr_1.8fr_1.1fr]">
        <section className={carte}>{titre('Disponibilité', 'produits')}
          <p className="text-3xl font-bold text-[#10B981]">{produits.length ? Math.round((1 - rupture.length / produits.length) * 100) : 0} %</p>
          <p>Disponibles à la vente : <b>{produits.length - rupture.length}</b></p><p>Indisponibles : <b className="text-[#EF4444]">{rupture.length}</b></p>
          <p>Payées, à traiter : <b className="text-[#F59E0B]">{cmds.filter(c => c.paiement === 'confirme' && ['nouvelle', 'payee'].includes(c.statut)).length}</b></p>
          {rupture.slice(0, 3).map(p => <p key={p.id} className="truncate text-xs text-slate-500">À vérifier : {p.nom}</p>)}
        </section>
        <section className={`${carte} overflow-x-auto`}>{titre('Dernières commandes', 'commandes')}
          <table className="w-full whitespace-nowrap text-left"><thead className="text-[11px] text-slate-500"><tr><th>N°</th><th>Client</th><th>Montant</th><th>Statut</th><th>Date</th></tr></thead>
            <tbody>{cmds.slice(0, 5).map(c => <tr key={c.id} className="border-t border-[#E8E7F3]"><td className="py-2">#{c.id}</td><td className="max-w-32 truncate">{c.nom}</td><td>{nb(c.total)} {c.devise}</td><td><span className={`rounded-full px-2 py-0.5 text-[11px] ${STATUTS[c.statut]?.[1]}`}>{STATUTS[c.statut]?.[0] ?? c.statut}</span></td><td>{jour(new Date(c.creee_le))}</td></tr>)}</tbody></table>
          {!cmds.length && <p>Aucune commande.</p>}
        </section>
        <section className={carte}>{titre('Activités récentes', 'commandes')}
          {cmds.slice(0, 5).map(c => <p key={c.id} className="flex items-center gap-2 py-1.5"><ShoppingCart size={16} color="#6C2BD9" /><span className="flex-1 truncate">Commande #{c.id} de {c.nom}</span><span className="text-[11px] text-slate-500">{jour(new Date(c.creee_le))}</span></p>)}
        </section>
      </div>
    </main>
  )
}

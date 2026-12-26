import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Activity, BadgePercent, Bell, Box, CalendarDays, ChartColumn, MessageCircle, ChartNoAxesCombined, Factory, Folder, House, LogOut, Menu, Moon, Package, Search, Settings, ShoppingBag, ShoppingBasket, ShoppingCart, Sun, Trophy, Truck, UserRound, Users, Wallet } from 'lucide-react'
import type { Produit } from './data'
import { urlPhoto } from './photos'
import type { Source } from './sources'
import { bilan, useVentes } from './benefice'
import Grille from './Liste'
import { supabase } from './supabase'

export type Vue = 'tableau' | 'commandes' | 'produits' | 'reglages' | 'ventes' | 'paiements' | 'livraisons' | 'clients' | 'achats' | 'fournisseurs' | 'categories' | 'promotions' | 'utilisateurs' | 'messages'
type Cmd = { id: number; nom: string; telephone: string; total: number; devise: string; statut: string; paiement: string; creee_le: string; lignes: { produit_id: number; quantite: number; prix_unitaire: number }[] }

// vue absente : module pas encore développé, affiché grisé.
const MENU: [string, typeof House, Vue?][] = [['Tableau de bord', House, 'tableau'], ['Commandes', ShoppingCart, 'commandes'], ['Messages', MessageCircle, 'messages'], ['Produits', Package, 'produits'], ['Fournisseurs', Factory, 'fournisseurs'], ['Achats fournisseurs', ShoppingBasket, 'achats'], ['Paiements', Wallet, 'paiements'], ['Marges & Bénéfices', ChartNoAxesCombined, 'ventes'], ['Catégories', Folder, 'categories'], ['Promotions', BadgePercent, 'promotions'], ['Clients', Users, 'clients'], ['Livraisons & Suivi', Truck, 'livraisons'], ['Rapports', ChartColumn, 'ventes'], ['Utilisateurs', UserRound, 'utilisateurs'], ['Paramètres', Settings, 'reglages']]
const Periode = createContext(7)
const NOM = 'Siminko Tech'
// Toute la page est dessinée en 1672 × 941 (l’image de référence) puis mise à l’échelle de la fenêtre.
const taille = () => ({ z: innerWidth < 1024 ? 0 : Math.max(.95, Math.min(1.05, innerWidth / 1500, innerHeight / 860)), w: innerWidth, h: innerHeight })
const depuis = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d }
const STATUTS: Record<string, [string, string]> = { nouvelle: ['Nouvelle', 'bg-blue-100 text-blue-800'], payee: ['Payée', 'bg-violet-100 text-violet-800'], preparation: ['En préparation', 'bg-amber-100 text-amber-800'], expedition: ['Expédiée', 'bg-emerald-100 text-emerald-800'], livree: ['Livrée', 'bg-green-100 text-green-800'], annulee: ['Annulée', 'bg-red-100 text-red-800'] }
const nb = (n: number) => n.toLocaleString('fr-FR')
const jour = (d: Date) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
const carte = 'min-w-0 min-h-0 overflow-auto rounded-xl border border-[#E8E7F3] bg-white p-3 shadow-sm'

export function Cadre({ vue, aller, produits, children }: { vue: Vue; aller: (v: Vue) => void; produits: Produit[]; children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false)
  const [jours, setJours] = useState(7)
  const [sombre, setSombre] = useState(() => localStorage.getItem('theme') === 'sombre')
  const [t, setT] = useState(taille)
  useEffect(() => { const f = () => setT(taille()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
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
  const bureau = t.z > 0
  return (
    <Periode.Provider value={jours}>
    <div style={bureau ? { zoom: t.z, width: t.w / t.z, height: t.h / t.z } : undefined} className={`flex bg-[#F8F9FD] admin text-[15px] text-[#0A102F] ${sombre ? 'sombre' : ''} ${bureau ? 'overflow-hidden' : 'min-h-screen'}`}>
      {ouvert && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOuvert(false)} />}
      <aside className={`flex w-60 shrink-0 flex-col overflow-y-auto bg-[#0A102F] p-3 text-white max-lg:fixed max-lg:inset-y-0 max-lg:z-30 ${ouvert ? '' : 'max-lg:hidden'}`}>
        <img src="/logo-siminko.png" alt="Siminko Market" className="mx-auto mb-3 w-32 rounded-lg bg-white p-1.5" />
        {MENU.map(([nom, I, v], i) => {
          const actif = v === vue && MENU.findIndex(m => m[2] === vue) === i
          return <button key={nom} disabled={!v} title={v ? nom : 'Bientôt disponible'} onClick={() => v && va(v)} className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-1.5 transition duration-200 disabled:opacity-40 ${actif ? 'bg-gradient-to-r from-[#6C2BD9] to-[#8150F5] font-semibold' : 'enabled:hover:translate-x-0.5 enabled:hover:bg-white/10'}`}><I size={18} />{nom}{nom === 'Commandes' && nouvelles > 0 && <span className="ml-auto rounded-full bg-[#6C2BD9] px-2 text-xs">{nouvelles}</span>}</button>
        })}
        <a href="/" target="_blank" rel="noopener" className="mt-auto flex items-center gap-3 rounded-xl border border-[#6C2BD9] px-3 py-1"><ShoppingBag size={22} color="#A78BFA" /><span>Voir la boutique →</span></a>
        <p className="mt-1 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[#6C2BD9] font-bold">ST</span><span><b className="block">{NOM}</b>Administrateur</span></p>
        <button onClick={() => supabase.auth.signOut()} className="mt-1 flex shrink-0 justify-center gap-2 border-t border-white/10 pt-1"><LogOut size={18} />Se déconnecter</button>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-[50px] shrink-0 items-center gap-2 border-b border-[#E8E7F3] bg-white px-2 sm:gap-4 sm:px-6">
          <button className="lg:hidden" aria-label="Menu" onClick={() => setOuvert(true)}><Menu /></button>
          <div className="relative min-w-0 max-w-[630px] flex-1">
            <Search size={18} className="absolute left-4 top-2 text-slate-500" />
            <input id="recherche" value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher une commande, un produit, un client..." className="w-full rounded-xl bg-[#F1F1FA] py-1.5 pl-11 pr-16" />
            <kbd className="absolute right-3 top-1 rounded bg-white px-2 text-xs max-sm:hidden">Ctrl + K</kbd>
            {s.length > 1 && <div className="absolute inset-x-0 top-12 z-40 rounded-lg border bg-white p-2 shadow-lg">
              <p className="font-bold">Produits</p>
              {produits.filter(p => p.nom.toLowerCase().includes(s)).slice(0, 5).map(p => <button key={p.id} className="block w-full py-1 text-left" onClick={() => va('produits')}>{p.nom}</button>)}
              <p className="font-bold">Commandes et clients</p>
              {trouves.map(c => <button key={c.id} className="block w-full py-1 text-left" onClick={() => va('commandes')}>N° {c.id}, {c.nom}, {c.telephone}</button>)}
            </div>}
          </div>
          <button className="relative ml-auto" aria-label={`${nouvelles} nouvelles commandes`} onClick={() => va('commandes')}><Bell />{nouvelles > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-[#EF4444] px-1.5 text-[10px] text-white">{nouvelles}</span>}</button>
          <span className="rounded-xl bg-[#F1F1FA] px-3 py-1 font-semibold max-sm:hidden">🇫🇷 FR</span>
          <label className="flex items-center gap-2 rounded-xl bg-[#F1F1FA] px-3 py-1 font-semibold"><CalendarDays size={16} /><span className="max-xl:hidden">{jour(depuis(jours - 1))} – {jour(depuis(0))}/{new Date().getFullYear()}</span>
            <select aria-label="Période" value={jours} onChange={e => setJours(Number(e.target.value))} className="bg-transparent">{[1, 7, 30, 90, 365].map(n => <option key={n} value={n}>{n === 1 ? 'Aujourd’hui' : `${n} jours`}</option>)}</select></label>
          <button aria-label="Thème clair ou sombre" className="rounded-full bg-[#F1F1FA] p-1.5 text-[#F59E0B]" onClick={() => { localStorage.setItem('theme', sombre ? 'clair' : 'sombre'); setSombre(!sombre) }}>{sombre ? <Moon size={20} /> : <Sun size={20} />}</button>
        </header>
        <div className="min-h-0 flex-1 overflow-auto p-3">{children}</div>
        <footer className="flex shrink-0 justify-between border-t border-[#E8E7F3] bg-white px-6 py-2 text-xs"><span><b>SIMINKO MARKET</b> © {new Date().getFullYear()}. Tous droits réservés.</span><span>Version 1.0.0</span></footer>
      </div>
    </div>
    </Periode.Provider>
  )
}

const Courbe = ({ v, c, h = 'h-8' }: { v: number[]; c: string; h?: string }) => {
  const max = Math.max(...v, 1)
  const pts = v.map((y, i) => `${(i / Math.max(v.length - 1, 1)) * 100},${38 - (y / max) * 34}`).join(' ')
  return <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={`w-full ${h}`} aria-hidden><polygon points={`0,40 ${pts} 100,40`} fill={c} opacity=".12" /><polyline points={pts} fill="none" stroke={c} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
}

export default function Tableau({ vue, produits, sources, aller }: { vue: Vue; produits: Produit[]; sources: Record<number, Source> | null; aller: (v: Vue) => void }) {
  const [cmds, setCmds] = useState<Cmd[] | null>(null)
  const [erreur, setErreur] = useState('')
  const jours = useContext(Periode)
  const [devise, setDevise] = useState('GNF')
  const { liste: vendues, erreur: erreurVentes, charger } = useVentes()
  const [note, setNote] = useState('')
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

  const vPeriode = (vendues ?? []).filter(l => new Date(l.creee_le) >= debut(jours - 1))
  const { benefice, incomplets } = bilan(vPeriode)
  const pret = !!vendues && !erreurVentes
  const sql11 = 'Exécutez supabase/correctif-11-cout-complet.sql dans Supabase.'
  const ventes = new Map<number, number>()
  for (const c of periode.filter(c => c.paiement === 'confirme' && c.statut !== 'annulee')) for (const x of c.lignes) ventes.set(x.produit_id, (ventes.get(x.produit_id) ?? 0) + x.quantite)
  const unites = [...ventes.values()].reduce((a, b) => a + b, 0)
  const top = [...ventes].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const courbe = serie(somme)
  const rupture = produits.filter(p => p.rupture)
  const dispo = produits.length ? Math.round((1 - rupture.length / produits.length) * 100) : 0
  const haut = Math.max(...courbe, 4)
  const compact = (n: number) => Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(n)
  const x = (i: number) => jours === 1 ? 50 : (i / (jours - 1)) * 100
  const trace = jours === 1 ? `M0,${100 - (courbe[0] / haut) * 100} L100,${100 - (courbe[0] / haut) * 100}` : courbe.map((m, i) => { const y = 100 - (m / haut) * 100; if (!i) return `M0,${y}`; const mx = (x(i - 1) + x(i)) / 2; return `C${mx},${100 - (courbe[i - 1] / haut) * 100} ${mx},${y} ${x(i)},${y}` }).join(' ')

  const stats = [
    ['Chiffre d’affaires', `${nb(somme(periode))} ${devise}`, evol(somme(periode), somme(avant)), courbe, '#6C2BD9', Wallet],
    ['Commandes', nb(periode.length), evol(periode.length, avant.length), serie(l => l.length), '#3B82F6', ShoppingCart],
    ['Clients ayant commandé', nb(clients(periode)), evol(clients(periode), clients(avant)), serie(clients), '#10B981', Users],
    ['Bénéfice', pret ? `${nb(benefice)} GNF` : '—', erreurVentes ? sql11 : !pret ? 'Calcul…' : incomplets ? `Coût incomplet : ${incomplets} ligne(s) exclue(s)` : 'Coûts figés à la vente, toutes devises', Array.from({ length: jours }, (_, i) => bilan(vPeriode.filter(l => new Date(l.creee_le).toDateString() === debut(jours - 1 - i).toDateString())).benefice), '#F59E0B', ChartColumn],
  ] as const
  const titre = (t: string, v?: Vue, I: typeof House = ChartColumn) => <div className="mb-2 flex justify-between"><h2 className="flex items-center gap-2 text-base font-bold"><I size={20} color="#6C2BD9" />{t}</h2>{v && <button className="text-xs font-semibold text-[#6C2BD9]" onClick={() => aller(v)}>Voir tout →</button>}</div>
  const champ = 'rounded-lg border border-[#E8E7F3] bg-white px-2 py-1 text-[#0A102F]'

  if (vue === 'ventes') {
    async function completer(l: (typeof vPeriode)[number]) {
      if (!window.confirm('Figer le coût de cette ligne avec la fiche fournisseur actuelle ? Ce sera définitif.')) return
      const { data, error } = await supabase.rpc('completer_cout', { p_commande: l.commande_id, p_produit: l.produit_id, p_taille: l.taille, p_couleur: l.couleur })
      setNote(error || !data ? 'Impossible : complétez d’abord la fiche fournisseur du produit.' : 'Coût enregistré ✓')
      if (data) await charger()
    }
    const lignes = vPeriode.map(l => [jour(new Date(l.creee_le)), l.commande_id, l.client, produits.find(p => p.id === l.produit_id)?.nom ?? 'Supprimé', l.quantite,
      l.recette_gnf === null ? '—' : `${nb(l.recette_gnf)} GNF`,
      l.complet ? `${nb(l.cout_gnf!)} GNF` : <button key={`${l.commande_id}-${l.produit_id}-${l.taille}-${l.couleur}`} className="font-semibold text-amber-700 underline" onClick={() => void completer(l)}>Coût incomplet : compléter</button>,
      l.complet ? `${nb(l.recette_gnf! - l.cout_gnf!)} GNF` : '—'])
    return <section className={carte}>{titre(`Ventes payées, ${jours === 1 ? 'aujourd’hui' : `${jours} jours`}`)}
      {erreurVentes ? <p role="alert" className="text-red-700">{sql11}</p> : !vendues ? <p>Calcul…</p> : <>
        <p className="montant text-xl">Bénéfice : {nb(benefice)} GNF</p>
        {incomplets > 0 && <p className="text-amber-700">Coût incomplet : {incomplets} ligne(s) exclue(s) du bénéfice.</p>}
        <p role="status">{note}</p>
        {lignes.length ? <Grille titres={['Date', 'Commande', 'Client', 'Produit', 'Qté', 'Total', 'Coût', 'Bénéfice']} lignes={lignes} /> : <p>Aucune vente confirmée sur la période.</p>}
      </>}
    </section>
  }

  return (
    <main className="flex flex-col gap-3 lg:h-full">
      <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[linear-gradient(110deg,#0A102F,#6C2BD9,#8150F5)] px-6 py-1 text-white">
        <div><h1 className="text-xl font-bold">Bonjour {NOM} 👋</h1><p>Voici un aperçu de votre boutique aujourd’hui.</p></div>
        <ChartColumn size={36} className="ml-auto opacity-30 max-sm:hidden" /><ShoppingBag size={40} className="opacity-60 max-sm:hidden" />
        <div className="flex gap-2">
          <select aria-label="Devise" value={devise} onChange={e => setDevise(e.target.value)} className={champ}><option>GNF</option><option>FCFA</option></select>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([nom, val, note, v, c, I]) => <section key={nom} className={`${carte} !py-1.5 cursor-pointer transition hover:shadow-md`} role="button" tabIndex={0} onClick={() => aller(nom === 'Commandes' ? 'commandes' : nom.startsWith('Clients') ? 'clients' : 'ventes')}><p className="flex items-center gap-2 font-semibold"><I size={22} color={c} className="rounded-full bg-[#F8F9FD] p-1" />{nom}</p><p className="montant text-xl font-bold leading-6">{val}</p><p className="text-[13px] text-slate-500">{note}</p><Courbe v={v} c={c} h="h-4" /></section>)}
      </div>
      <div className="grid gap-3 lg:grid-rows-[minmax(0,1fr)] lg:min-h-0 lg:flex-[.95] lg:grid-cols-[2.15fr_1.55fr_1fr]">
        <section className={carte}>{titre('Évolution des ventes')}
          <div className="relative mb-5 ml-10 mr-5 mt-3 h-[calc(100%-4.2rem)] max-lg:h-48">
            {[0, 1, 2, 3, 4].map(i => <div key={i} className="absolute inset-x-0 border-t border-[#E8E7F3]" style={{ bottom: `${i * 25}%` }}><span className="absolute -left-10 -top-2 text-[13px]">{compact(haut * i / 4)}</span></div>)}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden><path d={`${trace} L100,100 L0,100 Z`} fill="#6C2BD9" opacity=".14" /><path d={trace} fill="none" stroke="#6C2BD9" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>
            {courbe.map((m, i) => <div key={i} className="group absolute inset-y-0 w-4 -translate-x-2" style={{ left: `${x(i)}%` }}>
              <i className={`absolute left-1 size-2 rounded-full bg-[#6C2BD9] ${jours > 7 ? 'opacity-0 group-hover:opacity-100' : ''}`} style={{ bottom: `calc(${(m / haut) * 100}% - 4px)` }} />
              <span className="absolute left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#6C2BD9] px-2 py-1 text-white group-hover:block" style={{ bottom: `calc(${(m / haut) * 100}% + 10px)` }}>{jour(debut(jours - 1 - i))} : {nb(m)} {devise}</span>
              {(jours === 7 || i % Math.ceil(jours / 7) === 0) && <span className="absolute -bottom-5 text-[13px]">{jour(debut(jours - 1 - i))}</span>}
            </div>)}
          </div>
        </section>
        <section className={carte}>{titre('Produits les plus vendus', 'ventes', Trophy)}
          {!top.length && <p>Aucune vente confirmée sur la période.</p>}
          {top.map(([id, n], i) => { const p = produits.find(p => p.id === id); return <div key={id} className="flex items-center gap-2 py-1"><b>{i + 1}</b>{p?.photos?.[0] ? <img src={urlPhoto(p.photos[0])} alt="" className="size-9 rounded object-cover" /> : <Package className="size-9 p-2" />}<div className="min-w-0 flex-1"><p className="truncate font-semibold">{p?.nom ?? 'Produit supprimé'}</p><p className="text-[13px]">{n} vente(s)</p><div className="h-1 rounded bg-[#6C2BD9]" style={{ width: `${(n / unites) * 100}%` }} /></div><b>{Math.round((n / unites) * 100)} %</b></div> })}
        </section>
        <section className="rounded-xl bg-gradient-to-br from-[#0A102F] to-[#6C2BD9] p-4 text-white"><h2 className="font-bold">Performance globale</h2><p className="text-2xl font-bold">{somme(avant) ? `${(((somme(periode) - somme(avant)) / somme(avant)) * 100).toFixed(1)} %` : '—'}</p><p className="text-xs">{somme(avant) ? 'du chiffre d’affaires, par rapport à la période précédente' : 'Données insuffisantes pour comparer'}</p><button className="mt-3 w-full rounded-lg bg-white py-2 font-bold text-[#0A102F]" onClick={() => aller('ventes')}>Voir le rapport →</button></section>
      </div>
      <div className="grid gap-3 lg:grid-rows-[minmax(0,1fr)] lg:min-h-0 lg:flex-1 lg:grid-cols-[1.2fr_2.1fr_1.35fr]">
        <section className={carte}>{titre('Gestion des stocks', 'produits', Box)}
          <div className="float-left mr-3 grid size-24 place-items-center rounded-full" style={{ background: `conic-gradient(#10B981 ${dispo}%, #E8E7F3 0)` }}><span className="grid size-20 place-items-center rounded-full bg-white text-2xl font-bold">{dispo} %</span></div>
          <p>Disponibles à la vente : <b>{produits.length - rupture.length}</b></p><p>Indisponibles : <b className="text-[#EF4444]">{rupture.length}</b></p>
          <p>Payées, à traiter : <b className="text-[#F59E0B]">{cmds.filter(c => c.paiement === 'confirme' && ['nouvelle', 'payee'].includes(c.statut)).length}</b></p>
          {rupture.slice(0, 3).map(p => <p key={p.id} className="truncate text-xs text-slate-500">À vérifier : {p.nom}</p>)}
        </section>
        <section className={`${carte} overflow-x-auto`}>{titre('Dernières commandes', 'commandes', ShoppingCart)}
          <table className="w-full whitespace-nowrap text-left"><thead className="text-[13px] text-slate-500"><tr><th>N°</th><th>Client</th><th>Montant</th><th>Statut</th><th>Date</th></tr></thead>
            <tbody>{cmds.slice(0, 5).map(c => <tr key={c.id} className="border-t border-[#E8E7F3]"><td className="py-2">#{c.id}</td><td className="max-w-32 truncate">{c.nom}</td><td className="montant">{nb(c.total)} {c.devise}</td><td><span className={`rounded-full px-2 py-0.5 text-[13px] ${STATUTS[c.statut]?.[1]}`}>{STATUTS[c.statut]?.[0] ?? c.statut}</span></td><td>{jour(new Date(c.creee_le))}</td></tr>)}</tbody></table>
          {!cmds.length && <p>Aucune commande.</p>}
        </section>
        <section className={carte}>{titre('Activités récentes', 'commandes', Activity)}
          {cmds.slice(0, 5).map(c => <p key={c.id} className="flex items-center gap-2 py-1.5"><ShoppingCart size={16} color="#6C2BD9" /><span className="flex-1 truncate">Commande #{c.id} de {c.nom}</span><span className="text-[13px] text-slate-500">{jour(new Date(c.creee_le))}</span></p>)}
        </section>
      </div>
    </main>
  )
}

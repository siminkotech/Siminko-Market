import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import { Accueil, Categorie } from './pages'
import './index.css'
import { chargerCategories } from './Categories'

// Chargés seulement quand on ouvre la page : l’accueil arrive plus vite.
const Catalogue = lazy(() => import('./Catalogue'))
const Contact = lazy(() => import('./Infos').then(m => ({ default: m.Contact })))
const Page = lazy(() => import('./Infos').then(m => ({ default: m.Page })))
const Promotions = lazy(() => import('./Infos').then(m => ({ default: m.Promotions })))
const Admin = lazy(() => import('./Admin'))
const Paiement = lazy(() => import('./Paiement'))
const Compte = lazy(() => import('./Compte'))
const Suivi = lazy(() => import('./Suivi'))
const Panier = lazy(() => import('./Panier'))
const Demande = lazy(() => import('./Demande'))
const Fiche = lazy(() => import('./Fiche'))
import Squelette from './Squelette'
const AdminInfos = lazy(() => import('./AdminInfos'))

// Attend les catégories, 3 secondes au plus.
void Promise.race([chargerCategories(), new Promise(ok => setTimeout(ok, 3000))]).finally(() => createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Suspense fallback={<Squelette />}><Routes>
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/infos" element={<AdminInfos />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Accueil />} />
        <Route path="/demande" element={<Demande />} />
        <Route path="/suivi" element={<Suivi />} />
        <Route path="/panier" element={<Panier />} />
        <Route path="/paiement" element={<Paiement />} />
        <Route path="/produit/:id" element={<Fiche />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/categorie/:slug" element={<Catalogue />} />
        <Route path="/promotions" element={<Promotions />} />
        <Route path="/compte" element={<Compte />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/info/:page" element={<Page />} />
        <Route path="*" element={<Categorie />} />
      </Route>
    </Routes></Suspense>
  </BrowserRouter>,
))

// Prépare les pages les plus visitées quand le navigateur est libre, sauf en mode économie de données.
const economie = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
if (!economie) setTimeout(() => { void import('./Fiche'); void import('./Panier') }, 4000)

import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import { Accueil, Categorie } from './pages'
import Catalogue from './Catalogue'
import Admin from './Admin'
import Panier from './Panier'
import Paiement from './Paiement'
import Fiche from './Fiche'
import Suivi from './Suivi'
import './index.css'
import Compte from './Compte'
import { Contact, Page, Promotions } from './Infos'
import { chargerCategories } from './Categories'

// Attend les catégories, 3 secondes au plus.
void Promise.race([chargerCategories(), new Promise(ok => setTimeout(ok, 3000))]).finally(() => createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/admin" element={<Admin />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Accueil />} />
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
    </Routes>
  </BrowserRouter>,
))

import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import { Accueil, Categorie } from './pages'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Accueil />} />
        <Route path="/categorie/:slug" element={<Categorie />} />
        <Route path="*" element={<Categorie />} />
      </Route>
    </Routes>
  </BrowserRouter>,
)

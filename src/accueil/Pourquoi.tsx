import { Link } from 'react-router-dom'
import { Eye, MessageCircle, Search, Wallet } from 'lucide-react'
import { useContenu } from '../contenu'

const ARGUMENTS = [
  [Search, 'Nous cherchons pour vous', 'Envoyez un lien ou une description du produit.'],
  [Eye, 'Prix connu à l’avance', 'Vous acceptez le prix avant de payer.'],
  [Wallet, 'Paiement local', 'Orange Money et Wave, avec vérification.'],
  [MessageCircle, 'Un interlocuteur', 'Posez vos questions à Siminko Market.'],
] as const

export default function Pourquoi() {
  const { contenu } = useContenu()
  return (
    <section className="mt-6 rounded-3xl bg-night p-4 text-center text-white md:mt-12 md:p-10">
      <h2 className="text-lg font-bold md:text-2xl">{contenu.titreMarche}</h2>
      <p className="mx-auto mt-2 max-w-2xl text-sm text-white/80 md:text-base">{contenu.texteMarche}</p>
      <ul className="mt-4 grid grid-cols-2 gap-2 md:mt-6 md:gap-3 lg:grid-cols-4">
        {ARGUMENTS.map(([Icone, titre, texte]) => <li key={titre} className="rounded-2xl bg-white/10 p-3 md:p-5"><Icone aria-hidden className="mx-auto mb-1 h-6 w-6 md:mb-2 md:h-8 md:w-8" /><h3 className="text-sm font-semibold md:text-base">{titre}</h3><p className="mt-1 text-xs text-white/80 md:text-sm">{texte}</p></li>)}
      </ul>
      <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm md:mt-6 md:gap-3 md:text-base">
        <Link to="/contact" className="btn btn-plein">Nous contacter</Link>
        <Link to="/suivi" className="btn bg-white text-night">Suivre ma commande</Link>
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useContenu } from './contenu'
import { urlPhoto } from './photos'

export default function Banniere() {
  const { contenu } = useContenu()
  // Une image envoyée dans Paramètres remplace toute la bannière.
  if (contenu.banniere) return <Link to="/catalogue" className="block"><img src={urlPhoto(contenu.banniere)} alt={contenu.banTitre} className="w-full rounded-3xl" /></Link>
  return (
    <section className="hero relative overflow-hidden rounded-3xl shadow-sm">
      <div aria-hidden className="lueur -left-20 -top-24 bg-bleu" />
      <div aria-hidden className="lueur -bottom-28 left-1/3 bg-indigo" />
      <div className="relative grid items-stretch md:grid-cols-[1.1fr_1fr]">
        <div className="self-center px-4 pt-4 text-center md:p-10 md:text-left">
          <img src={contenu.logo ? urlPhoto(contenu.logo) : '/logo-siminko.png'} alt={contenu.nom} className="hidden h-24 mix-blend-multiply md:block" />
          <h1 className="text-balance text-xl font-bold leading-tight text-night md:mt-4 md:text-2xl lg:text-4xl">{contenu.banTitre}</h1>
          <p className="mt-1 font-semibold text-indigo md:mt-3 md:text-lg">{contenu.banSlogan}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 md:mt-6 md:flex md:flex-wrap md:justify-start md:gap-3">
            <Link to="/catalogue" className="btn btn-plein !px-2 text-sm leading-tight md:!px-7 md:!py-3 md:text-lg">{contenu.bouton}<ArrowRight aria-hidden size={20} className="hidden md:block" /></Link>
            <Link to="/demande" className="btn border-2 border-indigo/30 bg-white/80 !px-2 text-sm leading-tight text-night md:!px-7 md:!py-3 md:text-lg">{contenu.menuDemande}</Link>
          </div>
        </div>
        <img src="/banniere-visuel.webp" alt="" width={1008} height={690} fetchPriority="high" decoding="async" className="fondu mx-auto h-auto w-full max-w-md self-center md:max-w-none" />
      </div>
      <p className="relative bg-night px-4 py-2 text-center text-sm font-semibold text-white md:py-3 md:text-base">{contenu.banBas}</p>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useContenu } from './contenu'
import { urlPhoto } from './photos'

export default function Banniere() {
  const { contenu } = useContenu()
  // Une image envoyée dans Paramètres remplace toute la bannière.
  if (contenu.banniere) return <Link to="/catalogue" className="block"><img src={urlPhoto(contenu.banniere)} alt={contenu.banTitre} className="w-full rounded-3xl" /></Link>
  return (
    <section className="relative overflow-hidden rounded-3xl bg-night shadow-lg">
      <div aria-hidden className="lueur -left-20 -top-24 !opacity-60 bg-indigo" />
      <div aria-hidden className="lueur -bottom-28 left-1/3 !opacity-40 bg-orange" />
      <div className="relative grid items-stretch md:grid-cols-[1.1fr_1fr]">
        <div className="self-center px-4 pt-4 text-center md:p-10 md:text-left">
          <img src={contenu.logo ? urlPhoto(contenu.logo) : '/logo-siminko.png'} alt={contenu.nom} className="hidden h-24 mix-blend-multiply md:block md:rounded-2xl md:bg-white md:p-2" />
          <h1 className="text-balance text-2xl font-extrabold leading-tight text-white md:mt-5 md:text-3xl lg:text-5xl">{contenu.banTitre}</h1>
          <p className="mt-2 text-white/85 md:mt-4 md:text-lg">{contenu.banSlogan}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 md:mt-6 md:flex md:flex-wrap md:justify-start md:gap-3">
            <Link to="/catalogue" className="btn btn-plein !px-2 text-sm leading-tight md:!px-7 md:!py-3 md:text-lg">{contenu.bouton}<ArrowRight aria-hidden size={20} className="hidden md:block" /></Link>
            <Link to="/demande" className="btn border-2 border-white/40 !px-2 text-sm leading-tight text-white md:!px-7 md:!py-3 md:text-lg">{contenu.menuDemande}</Link>
          </div>
        </div>
        <img src="/banniere-visuel.webp" alt="" width={1008} height={690} fetchPriority="high" decoding="async" className="fondu mx-auto bg-white md:h-full md:object-cover h-auto w-full max-w-md self-center md:max-w-none" />
      </div>
      <p className="relative border-t border-white/10 px-4 py-2 text-center text-sm font-semibold text-white md:py-3 md:text-base">{contenu.banBas}</p>
    </section>
  )
}

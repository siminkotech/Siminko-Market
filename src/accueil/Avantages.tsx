import { Headset, PackageSearch, ShieldCheck, Tag } from 'lucide-react'
import { useContenu } from '../contenu'

export default function Avantages() {
  const { contenu } = useContenu()
  const liste = [[ShieldCheck, contenu.avantage1], [Tag, contenu.avantage2], [PackageSearch, contenu.avantage3], [Headset, contenu.avantage4]] as const
  return (
    <ul aria-label="Nos services" className="mt-3 grid grid-cols-2 gap-2 md:mt-4 md:grid-cols-4 md:gap-3">
      {liste.map(([Icone, nom], i) => nom && (
        <li key={i} className="flex items-center gap-2 rounded-2xl bg-white p-2.5 md:gap-3 md:p-4 shadow-sm transition-transform hover:-translate-y-0.5">
          <span className="grid h-8 w-8 shrink-0 md:h-11 md:w-11 place-items-center rounded-xl bg-indigo/10 text-indigo"><Icone aria-hidden className="h-4 w-4 md:h-6 md:w-6" /></span>
          <span className="text-xs font-semibold leading-snug md:text-sm">{nom}</span>
        </li>
      ))}
    </ul>
  )
}

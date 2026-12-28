import { useContenu } from '../contenu'
import Titre from './Titre'

export default function Questions() {
  const { contenu } = useContenu()
  const liste = [['Comment commander ?', contenu.faq1], ['Comment payer ?', contenu.faq2], ['Quand serai-je livré ?', contenu.faq3], ['Comment suivre ma commande ?', contenu.faq4]].filter(q => q[1])
  return (
    <section>
      <Titre lien="/info/faq">Questions fréquentes</Titre>
      <div className="grid gap-2">{liste.map(([q, r]) => <details key={q} className="rounded-2xl border border-bord bg-white p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-gris">{r}</p></details>)}</div>
    </section>
  )
}

import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp, FaYoutube } from 'react-icons/fa6'
import { useContenu } from './contenu'

export default function Reseaux() {
  const { contenu } = useContenu()
  const liste = ([['Facebook', contenu.facebook, FaFacebook], ['Instagram', contenu.instagram, FaInstagram], ['TikTok', contenu.tiktok, FaTiktok], ['YouTube', contenu.youtube, FaYoutube], ['WhatsApp', contenu.whatsappLien, FaWhatsapp]] as const).filter(([, lien]) => lien.startsWith('https://'))
  if (!liste.length) return null
  return <div className="mt-3 flex gap-2">{liste.map(([nom, lien, Icone]) => <a key={nom} href={lien} target="_blank" rel="noreferrer" aria-label={nom} className="grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xl hover:bg-indigo"><Icone aria-hidden /></a>)}</div>
}

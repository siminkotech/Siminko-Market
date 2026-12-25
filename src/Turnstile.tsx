import { useCallback, useRef, useState } from 'react'

// Clé « site » : publique. La clé secrète est uniquement dans Cloudflare et Supabase.
const CLE = '0x4AAAAAAHBWVQZq4hRiP84M'
type Outil = { render(el: HTMLElement, options: object): string; reset(id: string): void; remove(id: string): void }
declare global { interface Window { turnstile?: Outil } }

let chargement: Promise<void> | null = null
const charger = () => chargement ??= new Promise<void>((ok, echec) => {
  const s = document.createElement('script')
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  s.onload = () => ok()
  s.onerror = () => { chargement = null; s.remove(); echec() }
  document.head.append(s)
})

// Affiche la vérification anti-robot. Un jeton ne sert qu'une fois : appeler renouveler() après chaque envoi.
export function useTurnstile() {
  const [jeton, setJeton] = useState('')
  const [panne, setPanne] = useState(false)
  const id = useRef('')
  const zone = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    let parti = false
    charger().then(() => {
      if (parti || !window.turnstile) return
      id.current = window.turnstile.render(el, { sitekey: CLE, language: 'fr', callback: setJeton, 'expired-callback': () => setJeton(''), 'error-callback': () => setJeton('') })
    }).catch(() => setPanne(true))
    return () => {
      parti = true
      if (id.current) window.turnstile?.remove(id.current)
      id.current = ''
      setJeton('')
    }
  }, [])
  const renouveler = useCallback(() => { setJeton(''); if (id.current) window.turnstile?.reset(id.current) }, [])
  const widget = <div><div ref={zone} />{panne && <p role="alert">La vérification anti-robot ne se charge pas. Actualisez la page.</p>}</div>
  return { jeton, widget, renouveler }
}

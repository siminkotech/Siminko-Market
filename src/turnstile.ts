// Vérification anti-robot Cloudflare Turnstile. Invisible sauf si Cloudflare demande un clic.
type Turnstile = { render(el: HTMLElement, o: object): string; remove(id: string): void }
declare global { interface Window { turnstile?: Turnstile } }

let chargement: Promise<Turnstile> | null = null
const charger = () => chargement ??= new Promise<Turnstile>((ok, ko) => {
  const s = document.createElement('script')
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  const echec = () => { chargement = null; s.remove(); ko(new Error('Turnstile indisponible')) }
  s.onload = () => window.turnstile ? ok(window.turnstile) : echec()
  s.onerror = echec
  document.head.append(s)
})

// Renvoie un jeton à usage unique, ou une chaîne vide si la vérification échoue.
export async function jetonHumain(action: 'commande' | 'demande' | 'newsletter' | 'compte'): Promise<string> {
  const cle = import.meta.env.VITE_TURNSTILE_SITE_KEY
  if (!cle) return ''
  try {
    const t = await charger()
    return await new Promise<string>(ok => {
      const boite = document.createElement('div')
      boite.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:100'
      document.body.append(boite)
      let id = ''
      const fin = (jeton: string) => { clearTimeout(delai); if (id) t.remove(id); boite.remove(); ok(jeton) }
      const delai = setTimeout(() => fin(''), 90000)
      id = t.render(boite, {
        sitekey: cle, action, language: 'fr', appearance: 'interaction-only',
        callback: (jeton: string) => setTimeout(() => fin(jeton)), 'error-callback': () => { setTimeout(() => fin('')); return true },
      })
    })
  } catch { return '' }
}

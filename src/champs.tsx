// Composants de formulaire complémentaires à Champ.tsx.
import { useEffect, useId, useRef, useState, type ClipboardEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Calendar, LoaderCircle, MessageSquare, Phone, Search, X, type LucideIcon } from 'lucide-react'
import Champ from './Champ'
import { PAYS } from './pays'

type Etat = { erreur?: string; succes?: boolean; chargement?: boolean; aide?: string }

function Cadre({ id, label, erreur, succes, chargement, aide, children }: Etat & { id: string; label: string; children: ReactNode }) {
  return (
    <div className="font-semibold">
      <label htmlFor={id}>{label}</label>
      <div className="relative mt-1">{children}{chargement && <LoaderCircle aria-label="Chargement" size={18} className="absolute right-9 top-4 animate-spin text-indigo" />}</div>
      <p id={`${id}-info`} className={`mt-1 text-sm font-normal ${erreur ? 'text-erreur' : succes ? 'text-succes' : 'text-gris'}`} role={erreur ? 'alert' : undefined}>{erreur ?? aide}</p>
    </div>
  )
}
const bordure = (e: Etat) => e.erreur ? '!border-erreur' : e.succes ? '!border-succes' : 'hover:!border-indigo/50'

export function Select({ label, erreur, succes, chargement, aide, children, className = '', ...p }: SelectHTMLAttributes<HTMLSelectElement> & Etat & { label: string }) {
  const id = useId()
  return (
    <Cadre {...{ id, label, erreur, succes, chargement, aide }}>
      <select {...p} id={id} disabled={p.disabled || chargement} aria-invalid={!!erreur} aria-describedby={`${id}-info`} className={`block w-full disabled:opacity-50 ${bordure({ erreur, succes })} ${className}`}>{children}</select>
    </Cadre>
  )
}

const AUTRES = ['Guinée', 'Sénégal', 'Côte d’Ivoire', 'Autre']
// valeur="code" envoie gn, sn, ci ; valeur="nom" envoie le nom, avec « Autre ».
export function CountrySelector({ valeur = 'code', ...p }: SelectHTMLAttributes<HTMLSelectElement> & Etat & { valeur?: 'code' | 'nom' }) {
  return (
    <Select label="Pays" autoComplete={valeur === 'code' ? 'country' : 'country-name'} {...p}>
      {valeur === 'code' ? Object.entries(PAYS).map(([c, x]) => <option key={c} value={c}>{x.nom}</option>) : AUTRES.map(n => <option key={n}>{n}</option>)}
    </Select>
  )
}

const INDICATIFS = [['+224', 'GN'], ['+221', 'SN'], ['+225', 'CI'], ['+223', 'ML'], ['+33', 'FR'], ['+1', 'US/CA'], ['+86', 'CN']]
function decouper(valeur: string) {
  const code = INDICATIFS.map(i => i[0]).find(c => valeur.startsWith(c))
  if (code) return [code, valeur.slice(code.length).trim()]
  return [valeur ? '' : '+224', valeur]
}
// Envoie un seul champ « name » : indicatif puis numéro, comme avant.
export function PhoneField({ name, label = 'Téléphone', defaultValue = '', required, aide }: { name: string; label?: string; defaultValue?: string; required?: boolean; aide?: string }) {
  const [depart] = useState(() => decouper(defaultValue))
  const [code, setCode] = useState(depart[0])
  const [numero, setNumero] = useState(depart[1])
  const cache = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const form = cache.current?.form
    const vider = () => { setCode(depart[0]); setNumero(depart[1]) }
    form?.addEventListener('reset', vider)
    return () => form?.removeEventListener('reset', vider)
  }, [depart])
  const n = numero.trim()
  // Un numéro saisi avec « + » garde son propre indicatif.
  const complet = !n ? '' : n.startsWith('+') || !code ? n : `${code} ${n}`
  return (
    <div className="grid grid-cols-[7rem_1fr] items-start gap-2">
      <Select label="Indicatif" autoComplete="off" value={code} onChange={e => setCode(e.target.value)}>
        {INDICATIFS.map(([c, p]) => <option key={c} value={c}>{p} {c}</option>)}<option value="">Autre</option>
      </Select>
      <Champ label={label} icone={Phone} type="tel" inputMode="tel" autoComplete="tel-national" required={required} minLength={6} maxLength={15} pattern="\+?[0-9 ]+" placeholder="620 00 00 00" aide={aide} defaultValue={depart[1]} onChange={e => setNumero(e.target.value)} />
      <input ref={cache} type="hidden" name={name} value={complet} />
    </div>
  )
}

export function SearchField({ value, changer, label, chargement }: { value: string; changer: (v: string) => void; label: string; chargement?: boolean }) {
  return (
    <div className="relative">
      <Search aria-hidden size={18} className="pointer-events-none absolute left-4 top-4 text-gris" />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={e => changer(e.target.value)} aria-busy={chargement} className="block w-full !pl-11 !pr-11 [&::-webkit-search-cancel-button]:hidden" />
      {chargement ? <LoaderCircle aria-hidden size={18} className="absolute right-4 top-4 animate-spin text-indigo" />
        : value && <button type="button" aria-label="Effacer la recherche" onClick={() => changer('')} className="absolute right-1 top-0.5 grid h-11 w-11 place-items-center text-gris"><X aria-hidden size={18} /></button>}
    </div>
  )
}

export function TextArea({ label, icone = MessageSquare, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; icone?: LucideIcon; aide?: string }) {
  return <Champ long label={label} icone={icone} {...(p as InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>)} />
}

export function DatePicker({ label, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; aide?: string }) {
  return <Champ {...(p as InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>)} label={label} icone={Calendar} type="date" />
}

function Coche({ type, label, erreur, succes, chargement, className = '', ...p }: InputHTMLAttributes<HTMLInputElement> & Etat & { label: ReactNode }) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-1 transition-colors hover:bg-mist has-disabled:cursor-default has-disabled:opacity-50 ${erreur ? 'text-erreur' : succes ? 'text-succes' : ''} ${className}`}>
      <input {...p} type={type} disabled={p.disabled || chargement} aria-invalid={!!erreur} className="h-5 w-5 accent-indigo" />
      <span>{label}{erreur && <span role="alert" className="block text-sm">{erreur}</span>}</span>
      {chargement && <LoaderCircle aria-label="Chargement" size={16} className="animate-spin" />}
    </label>
  )
}
export const Checkbox = (p: Omit<Parameters<typeof Coche>[0], 'type'>) => <Coche {...p} type="checkbox" />
export const Radio = (p: Omit<Parameters<typeof Coche>[0], 'type'>) => <Coche {...p} type="radio" />

// Code à usage unique : saisie, retour arrière et collage.
export function OTPInput({ longueur = 6, name, changer, erreur, succes, chargement, disabled }: Etat & { longueur?: number; name?: string; changer?: (code: string) => void; disabled?: boolean }) {
  const [cases, setCases] = useState<string[]>(() => Array(longueur).fill(''))
  const boites = useRef<(HTMLInputElement | null)[]>([])
  function ecrire(debut: number, texte: string) {
    const chiffres = texte.replace(/\D/g, '')
    const suite = [...cases]
    if (!chiffres) suite[debut] = ''
    else [...chiffres].slice(0, longueur - debut).forEach((c, i) => { suite[debut + i] = c })
    setCases(suite)
    changer?.(suite.join(''))
    if (chiffres) boites.current[Math.min(longueur - 1, debut + chiffres.length)]?.focus()
  }
  return (
    <fieldset disabled={disabled || chargement} aria-busy={chargement} className="disabled:opacity-50">
      <legend className="mb-1 font-semibold">Code de vérification</legend>
      <div className="flex gap-2">
        {cases.map((c, i) => <input key={i} ref={el => { boites.current[i] = el }} value={c} inputMode="numeric" autoComplete={i ? 'off' : 'one-time-code'} aria-label={`Chiffre ${i + 1}`}
          onChange={e => ecrire(i, c && e.target.value.length === 2 ? e.target.value.replace(c, '') : e.target.value)}
          onPaste={(e: ClipboardEvent) => { e.preventDefault(); ecrire(i, e.clipboardData.getData('text')) }}
          onFocus={e => e.target.select()}
          onKeyDown={e => {
            if (e.key !== 'Backspace') return
            e.preventDefault()
            if (c) ecrire(i, '')
            else if (i) { ecrire(i - 1, ''); boites.current[i - 1]?.focus() }
          }}
          className={`w-full min-w-0 max-w-12 !px-0 text-center text-xl ${bordure({ erreur, succes })}`} />)}
      </div>
      {name && <input type="hidden" name={name} value={cases.join('')} />}
      {erreur && <p role="alert" className="mt-1 text-sm text-erreur">{erreur}</p>}
    </fieldset>
  )
}

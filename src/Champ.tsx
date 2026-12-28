import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Eye, EyeOff, CircleCheck, Check, type LucideIcon } from 'lucide-react'

const CRITERES: [string, (v: string) => boolean][] = [['8 caractères minimum', v => v.length >= 8], ['Une majuscule', v => /[A-ZÀ-Ý]/.test(v)], ['Un chiffre', v => /\d/.test(v)], ['Un caractère spécial', v => /[^A-Za-zÀ-ÿ0-9]/.test(v)]]
const NIVEAUX = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort']

type Props = InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; icone: LucideIcon; aide?: string; long?: boolean; force?: boolean }

export default function Champ({ label, icone: Icone, aide, long, force, ...p }: Props) {
  const [erreur, setErreur] = useState('')
  const [ok, setOk] = useState(false)
  const [voir, setVoir] = useState(false)
  const [saisie, setSaisie] = useState('')
  const auto = useId()
  const id = p.id ?? auto
  const secret = p.type === 'password'
  const score = CRITERES.filter(([, test]) => test(saisie)).length
  const niveau = saisie.length >= 12 && score === 4 ? 4 : Math.max(0, score - 1)
  const boite = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const form = boite.current?.closest('form')
    const vider = () => { setOk(false); setErreur(''); setSaisie('') }
    form?.addEventListener('reset', vider)
    return () => form?.removeEventListener('reset', vider)
  }, [])
  const lire = (e: HTMLInputElement | HTMLTextAreaElement) => {
    const v = e.validity
    setOk(v.valid && e.value !== '')
    setErreur(v.valid ? '' : v.valueMissing ? 'Ce champ est obligatoire.' : v.tooShort ? `Au moins ${p.minLength} caractères.` : v.typeMismatch || v.patternMismatch ? (p.type === 'email' ? 'Adresse e-mail incomplète.' : 'Format incorrect.') : 'Valeur non acceptée.')
  }
  const commun = {
    ...p, id, type: secret && voir ? 'text' : p.type, 'aria-invalid': !!erreur, 'aria-describedby': `${id}-info`,
    className: `block w-full !pl-11 !pr-12 ${erreur ? '!border-erreur' : ok ? '!border-succes' : ''}`,
    onBlur: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => lire(e.currentTarget),
    onInvalid: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => lire(e.currentTarget),
    onInput: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => { setSaisie(e.currentTarget.value); if (erreur || ok || e.currentTarget.value.length > 3) lire(e.currentTarget) },
  }
  return (
    <div ref={boite} className="font-semibold">
      <label htmlFor={id}>{label}</label>
      <span className="group relative mt-1 block">
        <Icone aria-hidden size={18} className="pointer-events-none absolute left-4 top-4 text-gris group-focus-within:text-indigo" />
        {long ? <textarea {...commun} /> : <input {...commun} />}
        {secret ? <button type="button" onClick={() => setVoir(!voir)} aria-label={voir ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} aria-pressed={voir} className="absolute right-1 top-0.5 grid h-11 w-11 place-items-center text-gris">{voir ? <EyeOff aria-hidden size={18} /> : <Eye aria-hidden size={18} />}</button>
          : ok && <CircleCheck aria-hidden size={18} className="absolute right-4 top-4 text-succes" />}
      </span>
      <span id={`${id}-info`} className="block text-sm font-normal">
        {erreur ? <span role="alert" className="mt-1 block text-erreur">{erreur}</span> : aide && <span className="mt-1 block text-gris">{aide}</span>}
      </span>
      {force && saisie && <div aria-live="polite" className="mt-2 text-sm font-normal">
        <div aria-hidden className="flex gap-1">{NIVEAUX.map((n, i) => <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${i > niveau ? 'bg-bord' : niveau < 2 ? 'bg-erreur' : niveau < 3 ? 'bg-sun' : 'bg-succes'}`} />)}</div>
        <p className="mt-1">Sécurité : <b>{NIVEAUX[niveau]}</b></p>
        <ul className="grid sm:grid-cols-2">{CRITERES.map(([nom, test]) => <li key={nom} className={`flex items-center gap-1 ${test(saisie) ? 'text-night' : 'text-gris'}`}><Check aria-hidden size={14} className={test(saisie) ? 'text-succes' : 'opacity-30'} />{nom}<span className="sr-only">{test(saisie) ? ' : respecté' : ' : manquant'}</span></li>)}</ul>
      </div>}
    </div>
  )
}

export function Progression({ etape, noms }: { etape: number; noms: string[] }) {
  const pct = Math.round((etape + 1) / noms.length * 100)
  return (
    <div className="mb-5">
      <p className="flex justify-between text-sm font-semibold"><span aria-current="step">Étape {etape + 1} sur {noms.length} : {noms[etape]}</span><span>{pct} %</span></p>
      <div role="progressbar" aria-label="Progression" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 rounded-full bg-bord"><div style={{ width: `${pct}%` }} className="h-full rounded-full bg-orange transition-all duration-300" /></div>
    </div>
  )
}

// Vérifie les champs de l'étape affichée avant de passer à la suivante.
export function etapeValide(form: HTMLFormElement, etape: number) {
  const champs = [...form.querySelectorAll<HTMLInputElement>(`[data-etape="${etape}"] :is(input, textarea, select)`)]
  return champs.map(c => c.checkValidity()).every(Boolean)
}

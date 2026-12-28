import { useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import type { LucideIcon } from 'lucide-react'

type Props = InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; icone: LucideIcon; aide?: string; long?: boolean }

export default function Champ({ label, icone: Icone, aide, long, ...p }: Props) {
  const [erreur, setErreur] = useState('')
  const lire = (e: HTMLInputElement | HTMLTextAreaElement) => {
    const v = e.validity
    setErreur(v.valid ? '' : v.valueMissing ? 'Ce champ est obligatoire.' : v.tooShort ? `Au moins ${p.minLength} caractères.` : v.typeMismatch || v.patternMismatch ? (p.type === 'email' ? 'Adresse e-mail incomplète.' : 'Format incorrect.') : 'Valeur non acceptée.')
  }
  const commun = {
    ...p, 'aria-invalid': !!erreur, className: `block w-full !pl-11 ${erreur ? '!border-erreur' : ''}`,
    onBlur: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => lire(e.currentTarget),
    onInvalid: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => lire(e.currentTarget),
    onInput: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => { if (erreur) lire(e.currentTarget) },
  }
  return (
    <label className="block font-semibold">{label}
      <span className="relative mt-1 block">
        <Icone aria-hidden size={18} className="pointer-events-none absolute left-4 top-4 text-gris" />
        {long ? <textarea {...commun} /> : <input {...commun} />}
      </span>
      {erreur ? <span role="alert" className="mt-1 block text-sm font-normal text-erreur">{erreur}</span> : aide && <span className="mt-1 block text-sm font-normal text-gris">{aide}</span>}
    </label>
  )
}

export function Progression({ etape, noms }: { etape: number; noms: string[] }) {
  return <ol aria-label="Progression" className="mb-4 flex gap-2">{noms.map((n, i) => <li key={n} aria-current={i === etape ? 'step' : undefined} className={`flex-1 border-t-4 pt-1 text-xs font-semibold transition-colors ${i <= etape ? 'border-orange text-night' : 'border-bord text-gris'}`}>{i + 1}. {n}</li>)}</ol>
}

// Vérifie les champs de l'étape affichée avant de passer à la suivante.
export function etapeValide(form: HTMLFormElement, etape: number) {
  const champs = [...form.querySelectorAll<HTMLInputElement>(`[data-etape="${etape}"] :is(input, textarea, select)`)]
  return champs.map(c => c.checkValidity()).every(Boolean)
}

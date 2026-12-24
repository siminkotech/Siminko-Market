export default function Choix({ nom, liste, valeur, choisir, groupe = nom }: { nom: string; liste: string[]; valeur: string; choisir: (v: string) => void; groupe?: string }) {
  if (!liste.length) return null
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{nom}</legend>
      <div className="flex flex-wrap gap-2">
        {liste.map(v => (
          <label key={v} className="cursor-pointer rounded-lg border-2 border-ink/15 bg-white px-4 py-2 has-checked:border-indigo has-checked:bg-indigo has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-sun">
            <input type="radio" name={groupe} value={v} checked={valeur === v} onChange={() => choisir(v)} className="sr-only" />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

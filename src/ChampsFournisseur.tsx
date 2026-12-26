import { useState } from 'react'
import { useFournisseurs } from './Annuaire'
import { complet, cout, detecter, FOURNISSEURS, type Source } from './sources'

const champ = 'block w-full rounded-lg border border-ink/20 bg-white px-3 py-2 text-base'

export default function ChampsFournisseur({ source, taux, prixGnf }: { source?: Source; taux: number; prixGnf: number }) {
  const [lien, setLien] = useState(source?.lien ?? '')
  const [v, setV] = useState({ achat_usd: source?.achat_usd ?? 0, taux: source?.taux ?? taux, frais_gnf: source?.frais_gnf ?? 0, douane_gnf: source?.douane_gnf ?? null, taxes_gnf: source?.taxes_gnf ?? null, livraison_gnf: source?.livraison_gnf ?? null })
  const total = cout(v)
  const { liste } = useFournisseurs()
  const marge = prixGnf - total
  const nombre = (cle: keyof typeof v, nom: string, pas: string) => (
    <label className="text-sm">{nom}
      <input name={cle} type="number" min="0" step={pas} className={champ} value={v[cle] ?? ''} onChange={e => setV({ ...v, [cle]: e.target.value === '' ? (cle.match(/douane|taxes|livraison/) ? null : 0) : Number(e.target.value) })} />
    </label>
  )
  return (
    <fieldset className="grid gap-2 rounded-lg border-2 border-indigo/20 p-3 md:col-span-3 md:grid-cols-3">
      <legend className="px-1 font-semibold">Fournisseur, visible par vous seul</legend>
      <label className="text-sm md:col-span-3">Lien de l’article (AliExpress, Alibaba…)
        <input name="lien" type="url" pattern="https://.*" maxLength={2000} placeholder="https://" className={champ} value={lien} onChange={e => setLien(e.target.value.trim())} />
      </label>
      {lien && <p className="text-sm md:col-span-3">Fournisseur reconnu : <strong>{FOURNISSEURS[detecter(lien)]}</strong></p>}
      {liste && (
        <label className="text-sm md:col-span-3">Fiche fournisseur
          <select key={liste.length} name="fournisseur_id" defaultValue={source?.fournisseur_id ?? ''} className={champ}>
            <option value="">Aucune</option>
            {liste.map(x => <option key={x.id} value={x.id}>{x.nom}{x.pays && `, ${x.pays}`}</option>)}
          </select>
        </label>
      )}
      <label className="text-sm md:col-span-3">Vendeur ou contact
        <input name="contact" maxLength={200} defaultValue={source?.contact} className={champ} />
      </label>
      {nombre('achat_usd', 'Prix d’achat (USD)', '0.01')}
      {nombre('taux', 'Taux : 1 USD en GNF', '1')}
      {nombre('frais_gnf', 'Transport et autres frais, hors douane (GNF)', '1')}
      {nombre('douane_gnf', 'Douane (GNF), 0 si aucune', '1')}
      {nombre('taxes_gnf', 'Taxes (GNF), 0 si aucune', '1')}
      {nombre('livraison_gnf', 'Livraison au client (GNF), 0 si aucune', '1')}
      {total > 0 && !complet(v) && <p className="font-semibold text-amber-700 md:col-span-3">Coût incomplet : remplissez achat, taux, douane, taxes et livraison.</p>}
      {complet(v) && (
        <p className={`md:col-span-3 ${prixGnf && marge <= 0 ? 'font-semibold text-red-700' : ''}`}>
          Coût : {total.toLocaleString('fr-FR')} GNF. {prixGnf
            ? `Marge : ${marge.toLocaleString('fr-FR')} GNF par article.`
            : 'Saisissez le prix de vente en GNF pour voir la marge.'}
        </p>
      )}
    </fieldset>
  )
}

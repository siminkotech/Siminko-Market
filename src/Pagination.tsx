export const PAR_PAGE = 20

export default function Pagination({ page, total, aller }: { page: number; total: number; aller: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / PAR_PAGE))
  return (
    <div className="flex items-center justify-end gap-3">
      <span>{total} résultat(s), page {page + 1} sur {pages}</span>
      <button type="button" disabled={page === 0} onClick={() => aller(page - 1)} className="disabled:opacity-40">Précédent</button>
      <button type="button" disabled={page >= pages - 1} onClick={() => aller(page + 1)} className="disabled:opacity-40">Suivant</button>
    </div>
  )
}

export default function Squelette() {
  return (
    <div role="status" aria-label="Chargement" className="mx-auto grid max-w-6xl grid-cols-2 gap-3 p-4 md:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => <div key={i} aria-hidden className="squelette aspect-[3/4] rounded-2xl" />)}
      <span className="sr-only">Chargement…</span>
    </div>
  )
}

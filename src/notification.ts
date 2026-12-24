// Notification affichée 2 secondes après chaque écriture réussie dans la base.
export async function fetchNotifie(entree: RequestInfo | URL, options?: RequestInit) {
  const reponse = await fetch(entree, options)
  const url = String(entree instanceof Request ? entree.url : entree)
  const methode = options?.method ?? 'GET'
  if (reponse.ok && /\/rest\/v1\/(?!rpc\/|messages)/.test(url) && ['POST', 'PATCH', 'DELETE'].includes(methode)) {
    document.getElementById('notification')?.remove()
    const n = document.createElement('div')
    n.id = 'notification'
    n.setAttribute('role', 'status')
    n.textContent = methode === 'DELETE' ? 'Supprimé ✓' : 'Enregistré ✓'
    n.style.cssText = 'position:fixed;top:20px;right:20px;z-index:99;background:#10B981;color:#fff;padding:14px 22px;border-radius:12px;font:bold 18px Inter,system-ui,sans-serif;box-shadow:0 8px 24px #0003'
    document.body.append(n)
    setTimeout(() => n.remove(), 2000)
  }
  return reponse
}

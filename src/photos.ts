import { supabase } from './supabase'

// Un chemin qui commence par « / » désigne une image livrée avec le site.
export const urlPhoto = (chemin: string) => chemin.startsWith('/') ? chemin : supabase.storage.from('produits').getPublicUrl(chemin).data.publicUrl

// Réduit la photo avant l'envoi : une image de téléphone pèse plusieurs Mo.
async function reduire(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier)
  const echelle = Math.min(1, 1200 / Math.max(image.width, image.height))
  const toile = document.createElement('canvas')
  toile.width = Math.round(image.width * echelle)
  toile.height = Math.round(image.height * echelle)
  const dessin = toile.getContext('2d')!
  dessin.fillStyle = '#fff'
  dessin.fillRect(0, 0, toile.width, toile.height)
  dessin.drawImage(image, 0, 0, toile.width, toile.height)
  return new Promise((ok, echec) => toile.toBlob(b => (b ? ok(b) : echec(new Error('Image illisible'))), 'image/jpeg', 0.82))
}

export const supprimerPhotos = async (chemins: string[]) => {
  const stockees = chemins.filter(c => !c.startsWith('/'))
  if (stockees.length) await supabase.storage.from('produits').remove(stockees)
}

export async function envoyerPhotos(fichiers: File[]) {
  const chemins: string[] = []
  try {
    for (const fichier of fichiers) {
      const chemin = `${crypto.randomUUID()}.jpg`
      const { error } = await supabase.storage.from('produits').upload(chemin, await reduire(fichier), { contentType: 'image/jpeg', cacheControl: '31536000' })
      if (error) throw error
      chemins.push(chemin)
    }
  } catch (erreur) {
    await supprimerPhotos(chemins)
    throw erreur
  }
  return chemins
}

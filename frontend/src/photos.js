// Reduit une photo du telephone (souvent 4 a 12 Mo) avant l'envoi : 1600 px au plus sur le grand cote,
// en JPEG. createImageBitmap tient compte de l'orientation EXIF (photo prise en portrait).
const MAX_SIDE = 1600
const QUALITY = 0.85

export async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Photo illisible'))), 'image/jpeg', QUALITY)
  })
}

import { reactive } from 'vue'

// Notification en bas de l'ecran, avec un bouton d'action facultatif ("Annuler").
// Une seule a la fois : la suivante remplace la precedente.
export const toast = reactive({ id: 0, message: '', actionLabel: '', action: null })

let timer = null

export function showToast(message, { actionLabel = '', action = null, duration = 8000 } = {}) {
  clearTimeout(timer)
  Object.assign(toast, { id: toast.id + 1, message, actionLabel, action })
  timer = setTimeout(hideToast, duration)
}

export function hideToast() {
  clearTimeout(timer)
  Object.assign(toast, { message: '', actionLabel: '', action: null })
}

// Lance l'action (une seule fois) puis ferme la notification
export async function runToastAction() {
  const action = toast.action
  hideToast()
  if (action) await action()
}

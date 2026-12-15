// Message a afficher pour un appel a l'API qui a echoue (erreur axios) :
// - message du serveur s'il en donne un ("« Lait » est déjà dans le frigo.") ;
// - delai depasse ou reseau coupe : le message de l'ecran suivi de la raison
//   ("Impossible de charger le frigo. Le serveur met trop de temps à répondre…") ;
// - sinon le message de repli propre a l'ecran.
export const TIMEOUT_MESSAGE = 'Le serveur met trop de temps à répondre. Vérifie ta connexion, puis réessaie.'
export const OFFLINE_MESSAGE = 'Pas de connexion : vérifie le Wi-Fi ou le réseau, puis réessaie.'
export const UNREACHABLE_MESSAGE = 'Serveur injoignable pour le moment : vérifie ta connexion, puis réessaie.'

export function isTimeout(error) {
  return error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT'
}

export function errorMessage(error, fallback, online = globalThis.navigator?.onLine ?? true) {
  if (isTimeout(error)) return `${fallback} ${TIMEOUT_MESSAGE}`
  if (error?.response) {
    const serverMessage = error.response.data?.error
    return typeof serverMessage === 'string' && serverMessage.trim() ? serverMessage : fallback
  }
  // Requete partie sans reponse : reseau coupe, serveur arrete, CORS refuse
  if (error?.request || error?.code === 'ERR_NETWORK') {
    return `${fallback} ${online ? UNREACHABLE_MESSAGE : OFFLINE_MESSAGE}`
  }
  return fallback
}

// Ligne de journal pour la console : quel appel, quels parametres, quel resultat
export function describeFailure(error) {
  const config = error?.config ?? {}
  const call = `${(config.method ?? '?').toUpperCase()} ${config.baseURL ?? ''}${config.url ?? ''}`
  const params = config.params ? ` params=${JSON.stringify(config.params)}` : ''
  const outcome = error?.response
    ? `HTTP ${error.response.status} ${JSON.stringify(error.response.data ?? '')}`
    : isTimeout(error) ? `délai dépassé (${config.timeout} ms)` : `sans réponse (${error?.code ?? error?.message})`
  return `[API] ${call}${params} → ${outcome}`
}

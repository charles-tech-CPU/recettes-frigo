// Icones d'aliments Fluent Emoji Flat (Microsoft, licence MIT :
// https://github.com/microsoft/fluentui-emoji), regroupees dans assets/food-icons.svg.
// Le fichier est servi a part avec un nom unique : telecharge une seule fois puis garde
// en cache par le navigateur, puis insere dans la page pour que <use href="#fe-..."> le trouve.
// Un aliment dont l'emoji n'a pas d'icone ici prend l'icone de sa categorie (FoodImage).

import spriteUrl from './assets/food-icons.svg?url'

// Points de code des icones presentes dans le fichier
const AVAILABLE = new Set([
  '1f32d', '1f32e', '1f32f', '1f330', '1f331', '1f334', '1f336', '1f339', '1f33b', '1f33c',
  '1f33d', '1f33e', '1f33f', '1f341', '1f343', '1f344', '1f345', '1f346', '1f347', '1f348',
  '1f349', '1f34a', '1f34b', '1f34c', '1f34d', '1f34e', '1f34f', '1f350', '1f351', '1f352',
  '1f353', '1f354', '1f355', '1f356', '1f357', '1f359', '1f35a', '1f35b', '1f35c', '1f35d',
  '1f35e', '1f35f', '1f360', '1f361', '1f363', '1f366', '1f367', '1f368', '1f36a', '1f36b',
  '1f36c', '1f36e', '1f36f', '1f370', '1f371', '1f372', '1f375', '1f376', '1f377', '1f378',
  '1f37a', '1f37c', '1f37e', '1f37f', '1f383', '1f38b', '1f3a8', '1f416', '1f419', '1f41a',
  '1f41f', '1f438', '1f4a7', '1f6e2', '1f942', '1f943', '1f950', '1f951', '1f952', '1f953',
  '1f954', '1f955', '1f956', '1f957', '1f959', '1f95a', '1f95b', '1f95c', '1f95d', '1f95e',
  '1f95f', '1f963', '1f964', '1f965', '1f966', '1f967', '1f968', '1f969', '1f96a', '1f96b',
  '1f96c', '1f96d', '1f96f', '1f980', '1f983', '1f986', '1f990', '1f991', '1f99e', '1f9aa',
  '1f9c0', '1f9c1', '1f9c2', '1f9c3', '1f9c4', '1f9c5', '1f9c6', '1f9c8', '1f9ca', '1fad0',
  '1fad1', '1fad2', '1fad3', '1fad8', '1fad9', '1fada', '1fadb', '2615', '2b1c'
])

// "🍅" -> "fe-1f345", null sans icone (pastilles de couleur, emoji absent...)
export function foodIconId(emoji) {
  const code = emoji?.replace(/️/g, '').codePointAt(0)?.toString(16)
  return code && AVAILABLE.has(code) ? `fe-${code}` : null
}

let loading = null

export function loadFoodIcons() {
  loading ??= fetch(spriteUrl)
    .then(response => (response.ok ? response.text() : Promise.reject(new Error(response.statusText))))
    .then(svg => {
      // Pas de display:none : les degrades et masques des icones ne s'afficheraient plus
      const holder = document.createElement('div')
      holder.setAttribute('aria-hidden', 'true')
      holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'
      holder.innerHTML = svg
      document.body.prepend(holder)
    })
    .catch(() => {
      loading = null // nouvel essai au prochain appel
    })
  return loading
}

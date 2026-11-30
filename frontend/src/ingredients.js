// Unites et catalogue des aliments proposes a l'ajout (voir foodCatalog.js).
// Seuls les plus courants sont traduits par le backend pour chercher des recettes
// (IngredientTranslations.java) ; les autres restent ajoutables au frigo.

import { FOOD_CATALOG } from './foodCatalog'
import { categoryKeyOf } from './categories'

export const UNITS = [
  { value: 'pièce', label: 'pièce(s)' },
  { value: 'g', label: 'g' },
  { value: 'kg', label: 'kg' },
  { value: 'ml', label: 'ml' },
  { value: 'cl', label: 'cl' },
  { value: 'L', label: 'L' },
  { value: 'c. à soupe', label: 'c. à soupe' },
  { value: 'c. à café', label: 'c. à café' },
  { value: 'pincée', label: 'pincée(s)' },
  { value: 'tranche', label: 'tranche(s)' },
  { value: 'boîte', label: 'boîte(s)' },
  { value: 'sachet', label: 'sachet(s)' },
  { value: 'botte', label: 'botte(s)' }
]

const DEFAULT_UNIT_BY_CATEGORY = {
  legumes: 'pièce',
  fruits: 'pièce',
  viandes: 'g',
  poissons: 'g',
  laitiers: 'g',
  feculents: 'g',
  epicerie: 'g',
  condiments: 'pièce',
  epices: 'g',
  boissons: 'L',
  surgeles: 'g',
  autres: 'pièce'
}

function withDefaultUnit(entry) {
  return { ...entry, unit: entry.unit ?? DEFAULT_UNIT_BY_CATEGORY[entry.categoryKey] ?? 'pièce' }
}

// Tout le catalogue, trie par nom : [{ name, categoryKey, emoji, img, unit, aliases }]
export const ALL_FOODS = Object.values(FOOD_CATALOG)
  .flat()
  .map(withDefaultUnit)
  .sort((a, b) => a.name.localeCompare(b.name, 'fr'))

// Aliments d'une categorie, tries, avec leur unite par defaut
export function ingredientsOf(categoryKey) {
  return ALL_FOODS.filter(food => food.categoryKey === categoryKey)
}

// Entree du catalogue pour un nom saisi ("tomates" -> Tomates, legumes, piece), null si hors catalogue
export function catalogEntry(name) {
  return ALL_FOODS.find(food => sameIngredient(food.name, name)) ?? null
}

// Aliment a afficher pour un ingredient du frigo ou de la liste de courses : celui du
// catalogue (avec son icone), sinon un aliment sans emoji (icone de sa categorie)
export function foodOf(name, category = null) {
  return catalogEntry(name) ?? { name, categoryKey: categoryKeyOf(category), emoji: null }
}

// Texte de recherche de chaque aliment : nom, synonymes et nom anglais de la photo
const SEARCH_TEXT = new Map(
  ALL_FOODS.map(food => [food, normalizeName([food.name, ...food.aliases, food.img ?? ''].join(' '))])
)

// Recherche en temps reel ("tom" -> Tomates, Tomates cerises..., puis Tomme ; "patate" -> Pommes de terre).
// Tous les mots tapes doivent apparaitre ; les noms qui commencent par la saisie passent devant.
export function searchFoods(query, categoryKey = null) {
  const words = normalizeName(query).split(/\s+/).filter(Boolean)
  const pool = categoryKey ? ingredientsOf(categoryKey) : ALL_FOODS
  if (!words.length) return pool
  const rank = food => {
    const name = normalizeName(food.name)
    if (name.startsWith(words[0])) return 0
    if (name.split(/[\s'-]+/).some(word => word.startsWith(words[0]))) return 1
    return 2
  }
  return pool
    .filter(food => words.every(word => SEARCH_TEXT.get(food).includes(word)))
    .map(food => ({ food, rank: rank(food) }))
    .sort((a, b) => a.rank - b.rank || a.food.name.length - b.food.name.length || a.food.name.localeCompare(b.food.name, 'fr'))
    .map(entry => entry.food)
}

export function defaultUnitOf(categoryKey) {
  return DEFAULT_UNIT_BY_CATEGORY[categoryKey] ?? 'pièce'
}

// "3" + "pièce" -> "3 pièces", "1.5" + "kg" -> "1,5 kg", "2" + "c. à soupe" -> "2 c. à soupe"
export function formatQuantity(amount, unit) {
  if (amount === null || amount === undefined || amount === '') return null
  const number = Number(amount)
  const text = number.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
  if (!unit) return text
  const plural = number >= 2 && PLURAL_UNITS.includes(unit)
  return `${text} ${plural ? unit + 's' : unit}`
}

const PLURAL_UNITS = ['pièce', 'pincée', 'tranche', 'boîte', 'sachet', 'botte']

// Pas d'un appui sur -/+ selon l'unite
export const STEP_BY_UNIT = { g: 50, kg: 0.5, ml: 50, cl: 10, L: 0.5 }

// Inverse de formatQuantity : "7 boîtes" -> { amount: 7, unit: 'boîte' }, "1,5 kg" -> { amount: 1.5, unit: 'kg' }.
// null si la quantite ne commence pas par un nombre (vide, "un peu"...)
export function parseQuantity(quantity) {
  const match = /^(\d[\d\s]*(?:[.,]\d+)?)\s*(.*)$/.exec(quantity?.trim() ?? '')
  if (!match) return null
  const amount = Number(match[1].replace(/\s/g, '').replace(',', '.'))
  if (Number.isNaN(amount)) return null
  const singular = match[2].endsWith('s') ? match[2].slice(0, -1) : ''
  const unit = PLURAL_UNITS.includes(singular) ? singular : match[2]
  return { amount, unit }
}

// Quantite apres un appui sur -/+ : "7 boîtes" -> "6 boîtes" ; null si plus rien
export function stepQuantity(quantity, direction) {
  const parsed = parseQuantity(quantity)
  if (!parsed) return quantity
  const step = STEP_BY_UNIT[parsed.unit] ?? 1
  const next = Math.round((parsed.amount + direction * step) * 100) / 100
  return next > 0 ? formatQuantity(next, parsed.unit) : null
}

// Nom sans accents ni majuscules, pour comparer et rechercher ("Œufs" -> "oeufs")
export function normalizeName(name) {
  return name.trim().toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '')
}

// Meme ingredient au singulier ou au pluriel ("Tomate" = "tomates", "Œuf" = "oeufs")
export function sameIngredient(a, b) {
  const singular = name => normalizeName(name).split(/\s+/).map(w => (w.length > 3 ? w.replace(/[sx]$/, '') : w)).join(' ')
  return singular(a) === singular(b)
}

<template>
  <section class="photos">
    <h3>📸 Mes réalisations</h3>
    <p v-if="loading && !loaded" class="muted">Chargement des photos…</p>
    <p v-else-if="loadError" class="error" role="alert">
      {{ loadError }}
      <button type="button" class="secondary retry" @click="load">↻ Réessayer</button>
    </p>
    <p v-else-if="!photos.length" class="muted">
      Pas encore de photo. Tu l'as cuisinée ? Prends-la en photo pour t'en souvenir.
    </p>
    <ul v-else class="photo-grid">
      <li v-for="photo in photos" :key="photo.id" class="photo">
        <button type="button" class="thumb" :aria-label="`Agrandir la photo du ${formatDate(photo.createdAt)}`" @click="zoom = photo">
          <img :src="api.photoUrl(photo.id)" :alt="`Photo du ${formatDate(photo.createdAt)}`" loading="lazy" />
        </button>
        <span class="photo-date">{{ formatDate(photo.createdAt) }}</span>
        <button
          type="button"
          class="photo-remove"
          :class="{ confirm: confirmId === photo.id }"
          :aria-label="confirmId === photo.id ? 'Confirmer la suppression de la photo' : 'Supprimer la photo'"
          @click="remove(photo)"
        >{{ confirmId === photo.id ? 'Supprimer ?' : '✕' }}</button>
      </li>
    </ul>

    <!-- Appareil photo direct, ou photos deja prises (plusieurs a la fois) -->
    <div class="photo-actions">
      <label class="button" :class="{ disabled: saving }">
        📷 Prendre une photo
        <input type="file" accept="image/*" capture="environment" :disabled="saving" @change="upload" />
      </label>
      <label class="button secondary" :class="{ disabled: saving }">
        🖼️ Choisir des photos
        <input type="file" accept="image/*" multiple :disabled="saving" @change="upload" />
      </label>
    </div>
    <p v-if="saving" class="muted">Envoi des photos…</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <div v-if="zoom" class="zoom" role="dialog" aria-label="Photo agrandie" @click="zoom = null">
      <img :src="api.photoUrl(zoom.id)" :alt="`Photo du ${formatDate(zoom.createdAt)}`" />
    </div>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue'
import api from '../services/api'
import { errorMessage } from '../services/errors'
import { shrinkPhoto } from '../photos'

const props = defineProps({
  // "mealdb:<id>" ou "perso:<id>"
  recipeKey: { type: String, required: true }
})

const photos = ref([])
const loaded = ref(false)
const loading = ref(false)
const loadError = ref('')
const saving = ref(false)
const error = ref('')
const zoom = ref(null)
// Suppression en deux temps, comme pour les recettes : premier appui = confirmation demandee
const confirmId = ref(null)

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    photos.value = await api.getPhotos(props.recipeKey)
    loaded.value = true
  } catch (e) {
    loadError.value = errorMessage(e, 'Impossible de charger les photos.')
  } finally {
    loading.value = false
  }
}

async function upload(event) {
  const files = [...event.target.files]
  event.target.value = '' // la meme photo pourra etre reprise
  if (!files.length) return
  saving.value = true
  error.value = ''
  try {
    const blobs = await Promise.all(files.map(shrinkPhoto))
    const added = await api.addPhotos(props.recipeKey, blobs)
    photos.value = [...photos.value, ...added]
  } catch (e) {
    error.value = errorMessage(e, "Impossible d'enregistrer les photos.")
  } finally {
    saving.value = false
  }
}

async function remove(photo) {
  if (confirmId.value !== photo.id) {
    confirmId.value = photo.id
    return
  }
  confirmId.value = null
  try {
    await api.deletePhoto(photo.id)
    photos.value = photos.value.filter(p => p.id !== photo.id)
  } catch (e) {
    error.value = errorMessage(e, 'Impossible de supprimer la photo.')
  }
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

watch(() => props.recipeKey, () => {
  photos.value = []
  loaded.value = false
  confirmId.value = null
  void load()
}, { immediate: true })
</script>

<style scoped>
.photos {
  margin-top: 20px; padding: 14px 16px; border-radius: 12px;
  background: #1c2433; border: 1px solid #2f3f57;
}
.photos h3 { margin: 0 0 10px; font-size: 17px; }
.muted { color: #9fb0c0; font-size: 14px; margin: 0 0 10px; }
.photo-grid {
  list-style: none; margin: 0 0 12px; padding: 0;
  display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px;
}
.photo { position: relative; display: flex; flex-direction: column; gap: 4px; }
.thumb { padding: 0; border: none; background: none; min-height: 0; border-radius: 10px; overflow: hidden; }
.thumb img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; }
.photo-date { font-size: 12px; color: #9fb0c0; }
.photo-remove {
  position: absolute; top: 6px; right: 6px; min-height: 36px; min-width: 36px; padding: 0 8px;
  background: rgba(18, 24, 31, 0.8); border-color: #37485a; color: #fff; font-size: 13px;
}
.photo-remove.confirm { background: #7a2b2b; border-color: #7a2b2b; }
.photo-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.photo-actions input { display: none; }
/* Libelles qui ouvrent le choix de fichier, habilles comme les boutons de l'appli */
.button {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 16px; padding: 12px 18px; min-height: 48px; border-radius: 8px;
  border: 1px solid #37485a; background: #2b6cb0; color: #fff; cursor: pointer;
}
.button.secondary { background: #2a3644; }
.button.disabled { opacity: 0.5; pointer-events: none; }
.zoom {
  position: fixed; inset: 0; z-index: 100; background: rgba(0, 0, 0, 0.9);
  display: flex; align-items: center; justify-content: center; padding: 16px; cursor: zoom-out;
}
.zoom img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 8px; }
.error { color: #ff6b6b; margin: 8px 0 0; }
.retry { margin-left: 8px; }
</style>

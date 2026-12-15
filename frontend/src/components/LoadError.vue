<script setup>
// Erreur de chargement d'un ecran : le message, et un bouton pour relancer le chargement
defineProps({
  message: { type: String, required: true },
  // Pendant la nouvelle tentative : bouton inactif
  retrying: { type: Boolean, default: false },
  // false quand reessayer ne changerait rien (ressource supprimee)
  retryable: { type: Boolean, default: true }
})
defineEmits(['retry'])
</script>

<template>
  <div class="load-error" role="alert">
    <p>⚠️ {{ message }}</p>
    <button v-if="retryable" type="button" class="secondary" :disabled="retrying" @click="$emit('retry')">
      {{ retrying ? 'Nouvelle tentative…' : '↻ Réessayer' }}
    </button>
  </div>
</template>

<style scoped>
.load-error {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
  margin: 12px 0; padding: 12px 14px; border-radius: 10px;
  background: #3a1d22; border: 1px solid #7f2d36; color: #ffb4b4;
}
.load-error p { margin: 0; flex: 1 1 220px; }
</style>

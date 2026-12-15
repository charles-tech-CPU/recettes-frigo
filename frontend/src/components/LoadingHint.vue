<template>
  <p class="loading-hint" role="status" aria-live="polite">
    <span class="spinner" aria-hidden="true"></span>
    <slot>Chargement…</slot>
  </p>
</template>

<style scoped>
.loading-hint {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  color: #9fb0c0; font-size: 15px; text-align: center; padding: 32px 0;
}
.spinner {
  width: 18px; height: 18px; flex: none; border-radius: 50%;
  border: 3px solid #2a3644; border-top-color: #7fd0ff;
  animation: spin 0.9s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 3s; } }
</style>

<template>
  <Transition name="toast">
    <div v-if="toast.message" :key="toast.id" class="toast" role="status" aria-live="polite">
      <span class="toast-message">{{ toast.message }}</span>
      <button v-if="toast.action" type="button" class="toast-action" @click="runToastAction">
        {{ toast.actionLabel || 'Annuler' }}
      </button>
      <button type="button" class="toast-close" aria-label="Fermer" @click="hideToast">×</button>
    </div>
  </Transition>
</template>

<script setup>
import { hideToast, runToastAction, toast } from '../toast'
</script>

<style scoped>
.toast {
  position: fixed; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); z-index: 50;
  transform: translateX(-50%);
  display: flex; align-items: center; gap: 10px;
  width: max-content; max-width: calc(100vw - 24px);
  padding: 8px 8px 8px 16px; border-radius: 14px;
  background: #0f172a; border: 1px solid #37485a; color: #e6ecf1;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
}
.toast-message { font-size: 15px; }
.toast-action {
  min-height: 40px; padding: 6px 14px; font-weight: 700;
  background: #fbbf24; border-color: #fbbf24; color: #1a1a1a;
}
.toast-close {
  min-height: 40px; width: 40px; padding: 0; font-size: 22px; line-height: 1;
  background: transparent; border-color: transparent; color: #9fb0c0;
}
.toast-enter-active, .toast-leave-active { transition: opacity 0.2s, transform 0.2s; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translate(-50%, 12px); }
</style>

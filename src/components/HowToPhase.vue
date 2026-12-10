<template>
  <!--
    One phase of a share method on the howto page: "setup" (done once) or "use" (each time you
    share). The steps come from an array in the locale files (howto.<method>.<phase>.steps).
    The "before" slot holds what the steps point at above them (the bookmarklet code); the default
    slot holds what comes after (a button the steps point at below, notes).
  -->
  <div>
    <h3 class="flex items-center gap-2 mb-2 font-semibold text-gray-900">
      <span
        class="shrink-0 flex items-center justify-center h-6 w-6 rounded-full text-xs text-white"
        :class="phase === 'setup' ? 'bg-gray-500' : 'bg-blue-600'"
        aria-hidden="true"
      >
        {{ phase === 'setup' ? 1 : 2 }}
      </span>
      {{ t(`howto.phases.${phase}`) }}
    </h3>
    <div class="pl-8">
      <slot name="before" />
      <ol class="list-decimal pl-5 space-y-1.5 text-sm text-gray-700">
        <li v-for="(step, i) in tm(`howto.${method}.${phase}.steps`)" :key="i">{{ rt(step) }}</li>
      </ol>
      <slot />
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

defineProps({
  method: { type: String, required: true },
  phase: { type: String, required: true, validator: (v) => ['setup', 'use'].includes(v) }
})

const { t, tm, rt } = useI18n()
</script>

<template>
  <!--
    The display theme: light / dark / follow the OS (the default). Three icon buttons as a radio
    group, like the theme switch in the footer of our other apps. It sits in the footer, not the
    header: people set it once, and the header is for getting around.
  -->
  <div role="radiogroup" :aria-label="$t('theme.label')" class="inline-flex items-center gap-1 rounded-md border border-input p-0.5">
    <button
      v-for="{ value, Icon } in OPTIONS"
      :key="value"
      type="button"
      role="radio"
      :aria-checked="preference === value"
      :aria-label="$t(`theme.${value}`)"
      :title="$t(`theme.${value}`)"
      class="rounded-sm p-1.5 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500"
      :class="preference === value ? 'bg-accent text-foreground' : 'text-subtle hover:text-foreground'"
      @click="setPreference(value)"
    >
      <component :is="Icon" class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup>
import { ComputerDesktopIcon, MoonIcon, SunIcon } from '@heroicons/vue/24/outline'
import { useTheme } from '@/composables/useTheme'

const OPTIONS = [
  { value: 'light', Icon: SunIcon },
  { value: 'dark', Icon: MoonIcon },
  { value: 'system', Icon: ComputerDesktopIcon }
]

const { preference, setPreference } = useTheme()
</script>

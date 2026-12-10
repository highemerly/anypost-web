import { computed, readonly, ref } from 'vue'
import {
  THEME_STORAGE_KEY,
  applyResolvedTheme,
  normalizeThemePreference,
  resolveTheme
} from '@/utils/theme'

const DARK_QUERY = '(prefers-color-scheme: dark)'

const readStoredPreference = () => {
  try {
    return normalizeThemePreference(localStorage.getItem(THEME_STORAGE_KEY))
  } catch {
    // プライベートブラウジングなどで localStorage が使えないとき
    return normalizeThemePreference(null)
  }
}

// 状態はモジュールに1つだけ持つ（フッターの切り替えがいくつ描画されても同じものを見る）。
// 最初の適用は <head> のスクリプトが済ませているので、ここはその後の変更だけを扱う
const media = window.matchMedia(DARK_QUERY)
const preference = ref(readStoredPreference())
const systemDark = ref(media.matches)
const resolved = computed(() => resolveTheme(preference.value, systemDark.value))

// 'system' のときは OS の設定の変化に追従する
media.addEventListener('change', (event) => {
  systemDark.value = event.matches
  applyResolvedTheme(resolved.value)
})

// 別のタブでの変更に追従する（key が null は localStorage.clear()）
window.addEventListener('storage', (event) => {
  if (event.key !== null && event.key !== THEME_STORAGE_KEY) return
  preference.value = readStoredPreference()
  applyResolvedTheme(resolved.value)
})

const setPreference = (next) => {
  preference.value = normalizeThemePreference(next)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference.value)
  } catch {
    // 保存できなくても、開いている間の切り替えは効かせる
  }
  applyResolvedTheme(resolved.value)
}

export function useTheme () {
  return { preference: readonly(preference), resolved, setPreference }
}

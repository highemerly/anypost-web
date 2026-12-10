<template>
  <div class="max-w-2xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <!-- Auto-redirect Modal -->
    <div v-if="autoRedirect && (isCheckingServer || countdown > 0)" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-card rounded-lg p-8 max-w-md mx-4 text-center">
        <div class="mb-4">
          <svg class="h-16 w-16 text-blue-500 mx-auto" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 9.586V6z" clip-rule="evenodd" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-foreground mb-2">
          {{ $t('share.autoRedirectTitle') }}
        </h3>
        <p v-if="isCheckingServer" class="text-sm text-muted-foreground mb-4">
          {{ $t('share.autoRedirectChecking') }}
        </p>
        <p v-else class="text-sm text-muted-foreground mb-4">
          {{ countdown }}{{ $t('share.autoRedirectMessage') }}
        </p>
        <div v-if="isCheckingServer" class="flex justify-center">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        </div>
        <div v-else class="w-full bg-track rounded-full h-2">
          <div class="bg-blue-600 h-2 rounded-full transition-all duration-1000" :style="{ width: `${((3 - countdown) / 2) * 100}%` }"></div>
        </div>
      </div>
    </div>

    <!-- Error Modal for missing instance when auto-redirect -->
    <div v-if="showAutoRedirectError" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-card rounded-lg p-8 max-w-md mx-4 text-center">
        <div class="mb-4">
          <svg class="h-16 w-16 text-red-500 mx-auto" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-red-900 dark:text-red-200 mb-2">
          {{ $t('share.autoRedirectErrorTitle') }}
        </h3>
        <p class="text-sm text-red-600 dark:text-red-400 mb-4">
          {{ $t('share.autoRedirectError') }}
        </p>
        <button
          @click="showAutoRedirectError = false"
          class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
        >
          {{ $t('share.close') }}
        </button>
      </div>
    </div>

    <div class="bg-card rounded-lg shadow-md p-6">
      <p class="text-muted-foreground mb-8">
        {{ $t('share.subtitle') }}
      </p>

      <!-- Query Parameters Loaded Notice -->
      <div v-if="hasQueryParams" class="mb-6 p-4 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900 rounded-md">
        <div class="flex">
          <div class="shrink-0">
            <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-green-800 dark:text-green-200">
              {{ $t('share.autoPostLoaded') }}
            </h3>
          </div>
        </div>
      </div>

      <!-- Server Name Required Notice -->
      <div v-if="!formData.instanceName.trim()" class="mb-6 p-4 bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-200 dark:border-yellow-900 rounded-md">
        <div class="flex">
          <div class="shrink-0">
            <svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-yellow-800 dark:text-yellow-200">
              {{ $t('share.serverNameRequired') }}
            </h3>
          </div>
        </div>
      </div>

      <!-- Top Submit Button -->
      <div class="mb-6">
        <button
          type="button"
          @click="handleSubmit"
          :disabled="!formData.instanceName.trim() || (instanceInfo && instanceInfo.type === 'unknown') || instanceStore.loading"
          class="w-full flex justify-center py-4 px-6 border border-transparent rounded-lg shadow-lg text-lg font-bold text-white bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-offset-card focus:ring-blue-500 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:hover:scale-100"
        >
          <span v-if="instanceStore.loading">{{ $t('common.loading') }}</span>
          <span v-else>🚀 {{ $t('share.postButton') }}</span>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Instance Name Input with Dropdown -->
        <div>
          <div class="flex items-baseline justify-between mb-2">
            <label for="instance-name" class="block text-sm font-medium text-body">
              {{ $t('share.instanceName') }}
            </label>
            <button
              type="button"
              class="inline-flex items-center text-xs text-link hover:text-link-hover hover:underline"
              aria-haspopup="dialog"
              @click="servicesDialog?.open()"
            >
              <svg class="h-3.5 w-3.5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
              </svg>
              {{ $t('share.viewSupportedServices') }}
            </button>
          </div>
          <div class="relative">
            <!-- Dropdown -->
            <select
              v-model="selectedPresetInstance"
              @change="handlePresetSelection"
              class="w-full px-3 py-2 mb-2 border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-muted"
            >
              <option value="">{{ $t('share.dropdownLabel') }}</option>
              <option v-if="rememberedServer" :value="rememberedServer" class="font-semibold bg-blue-50 dark:bg-blue-950">
                {{ rememberedServer }} ({{ $t('share.previouslyUsed') }})
              </option>
              <option value="mastodon.social">mastodon.social (Mastodon)</option>
              <option value="misskey.io">misskey.io (Misskey)</option>
              <option value="x.com">x.com (Twitter/X)</option>
              <option value="facebook.com">facebook.com (Facebook)</option>
            </select>

            <!--
              Manual Input. Phone keyboards capitalize the first letter and autocorrect words
              ("Mastodon.social", "misskey.io" -> "missed.io"), so turn those off and ask for the
              URL keyboard (it has "." and "/"). type stays "text": type="url" would make the form
              reject a bare host name like mastodon.social.
            -->
            <input
              id="instance-name"
              v-model="formData.instanceName"
              type="text"
              inputmode="url"
              autocapitalize="off"
              autocorrect="off"
              autocomplete="off"
              spellcheck="false"
              enterkeyhint="go"
              :placeholder="dynamicPlaceholder"
              class="w-full px-3 py-2 bg-card border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              :class="{ 'pr-10': instanceInfo && instanceInfo.type !== 'unknown' }"
              @input="handleInstanceChange"
              @focus="handleInputFocus"
              @blur="handleInputBlur"
            />
            <!-- Check Mark for Supported Instances -->
            <div v-if="instanceInfo && instanceInfo.type !== 'unknown'" class="absolute right-3 top-14 flex items-center">
              <svg class="h-5 w-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <!-- Loading Spinner -->
            <div v-else-if="instanceStore.loading" class="absolute right-3 top-14 flex items-center">
              <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            </div>
          </div>

          <!-- Instance Type Display -->
          <div v-if="instanceInfo" class="mt-2 flex items-center">
            <img
              v-if="instanceInfo.config?.icon"
              :src="instanceInfo.config.icon"
              :alt="instanceInfo.type"
              class="w-6 h-6 mr-2 logo"
              @error="handleImageError"
            />
            <span class="text-sm font-medium text-body">
              {{ $t('share.instanceType') }}: {{ instanceInfo.type }}
            </span>
            <!-- The type the API detected, when we have no share page for it -->
            <span v-if="instanceInfo.type === 'unknown' && instanceInfo.detectedType" class="text-xs text-faint ml-2">
              ({{ instanceInfo.detectedType }})
            </span>
          </div>

          <!-- Unified Error Display -->
          <div v-if="shouldShowErrorMessage" class="mt-2 p-4 bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-200 dark:border-yellow-900 rounded-md">
            <div class="flex">
              <div class="shrink-0">
                <svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  {{ getErrorMessage }}
                </h3>
              </div>
            </div>
          </div>

          <!-- Error Display (moved to unified section above) -->
          <!-- <div v-if="instanceStore.error" class="mt-2 text-sm text-red-600 dark:text-red-400">
            {{ instanceStore.error }}
          </div> -->
        </div>

        <!-- Post Text -->
        <div v-if="canUseParam('text')">
          <label for="post-text" class="block text-sm font-medium text-body mb-2">
            {{ $t('share.postText') }}
          </label>
          <textarea
            id="post-text"
            v-model="formData.text"
            rows="4"
            :placeholder="$t('share.postTextPlaceholder')"
            class="w-full px-3 py-2 bg-card border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          ></textarea>
          <!-- 文字数（URL・ハッシュタグ込みの見込み）。超えても投稿は止めない: 数え方は近似で、最後は共有先が判定する -->
          <p
            v-if="characterCount"
            data-testid="character-count"
            class="mt-1 text-right text-xs tabular-nums"
            :class="characterCount.count > characterCount.limit ? 'text-red-600 dark:text-red-400 font-medium' : 'text-subtle'"
          >
            {{ characterCount.count }} / {{ characterCount.limit }}
          </p>
        </div>

        <!-- URL -->
        <div v-if="canUseParam('url')">
          <label for="post-url" class="block text-sm font-medium text-body mb-2">
            {{ $t('share.postUrl') }}
          </label>
          <input
            id="post-url"
            v-model="formData.url"
            type="url"
            :placeholder="$t('share.postUrlPlaceholder')"
            class="w-full px-3 py-2 bg-card border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <!-- Hashtag -->
        <div v-if="canUseParam('hashtag')">
          <label for="hashtag" class="block text-sm font-medium text-body mb-2">
            {{ $t('share.hashtag') }}
          </label>
          <input
            id="hashtag"
            v-model="formData.hashtag"
            type="text"
            :placeholder="$t('share.hashtagPlaceholder')"
            class="w-full px-3 py-2 bg-card border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <!-- Visibility -->
        <div v-if="canUseParam('visibility') && availableVisibility.length > 0">
          <label for="visibility" class="block text-sm font-medium text-body mb-2">
            {{ $t('share.visibility') }}
          </label>
          <select
            id="visibility"
            v-model="formData.visibility"
            class="w-full px-3 py-2 bg-card border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option
              v-for="option in availableVisibility"
              :key="option"
              :value="option"
            >
              {{ $t(`share.visibilityOptions.${option}`) }}
            </option>
          </select>
        </div>

        <!-- Bottom Submit Button -->
        <div class="pt-4">
          <button
            type="submit"
            :disabled="!formData.instanceName.trim() || (instanceInfo && instanceInfo.type === 'unknown') || instanceStore.loading"
            class="w-full flex justify-center py-4 px-6 border border-transparent rounded-lg shadow-lg text-lg font-bold text-white bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-offset-card focus:ring-blue-500 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:hover:scale-100"
          >
            <span v-if="instanceStore.loading">{{ $t('common.loading') }}</span>
            <span v-else>🚀 {{ $t('share.postButton') }}</span>
          </button>
        </div>

        <!--
          Hand the text and URL to the OS share sheet (Web Share API), for apps AnyPost has no share
          page for. Only where the browser has navigator.share (phones, Safari, Chrome on Windows /
          ChromeOS) and there is something to share.
        -->
        <div v-if="canShareNatively && (formData.text.trim() || formData.url.trim())">
          <button
            type="button"
            class="w-full flex justify-center items-center py-3 px-6 border border-input rounded-lg text-base font-medium text-body bg-card hover:bg-muted focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-offset-card focus:ring-blue-500 transition-colors"
            @click="shareWithOtherApps"
          >
            <ArrowUpOnSquareIcon class="h-5 w-5 mr-2" aria-hidden="true" />
            {{ $t('share.shareWithOtherApps') }}
          </button>
        </div>

        <!-- Removed duplicate error displays - now unified above -->
      </form>
    </div>

    <!-- Clear Server History Button -->
    <div v-if="rememberedServer" class="mt-8 text-center">
      <button
        @click="clearServerHistory"
        class="text-sm text-subtle hover:text-red-600 dark:hover:text-red-400 underline transition-colors"
      >
        {{ $t('share.clearHistory') }}
      </button>
    </div>

    <SupportedServicesDialog ref="servicesDialog" />
  </div>
</template>

<script setup>
import { reactive, computed, onMounted, watch, ref, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useInstanceStore } from '@/stores/instanceStore'
import SupportedServicesDialog from '@/components/SupportedServicesDialog.vue'
import { normalizeServerName } from '@/utils/serverName'
import { countPost } from '@/utils/characterCount'
import { ArrowUpOnSquareIcon } from '@heroicons/vue/24/outline'

// Configuration constants
const DEBOUNCE_DELAY = 900 // ms

const route = useRoute()
const instanceStore = useInstanceStore()
const { t: $t } = useI18n()

// Form data
const formData = reactive({
  instanceName: '',
  text: '',
  url: '',
  visibility: 'public',
  hashtag: ''
})

// 対応サービス一覧のポップアップ
const servicesDialog = ref(null)

// Auto-redirect functionality
const autoRedirect = ref(false)
const isCheckingServer = ref(false)
const countdown = ref(0)
let countdownTimer = null

// Query parameters loaded flag
const hasQueryParams = ref(false)

// Auto-redirect error
const showAutoRedirectError = ref(false)

// Preset instance selection
const selectedPresetInstance = ref('')

// Placeholder rotation
const placeholderServers = ['mastodon.social', 'misskey.io', 'x.com', 'facebook.com', 'blob.cat', 'handon.club', 'pawoo.net', 'mstdn.jp', 'linkedin.com', 'b.hatena.ne.jp', 'line.me']
const currentPlaceholder = ref('')
let placeholderTimer = null
let typingTimer = null
const isTyping = ref(false)

// 前回使用したサーバー（ブラウザの localStorage にだけ置く。プライバシーポリシーに載せている）
const rememberedServer = ref('')

// Debounce timer
let debounceTimer = null
// Current request controller for cancellation
let currentRequestController = null

// Computed properties
const instanceInfo = computed(() => instanceStore.currentInstance)

// null: 共有先が決まっていない・上限が分からない・本文が投稿の本文にならない共有先
const characterCount = computed(() => {
  const info = instanceInfo.value
  if (!info || info.type === 'unknown') return null
  return countPost(formData, info.config, info.maxCharacters)
})

const availableVisibility = computed(() => {
  return instanceInfo.value?.config?.availableVisibility || []
})

const dynamicPlaceholder = computed(() => {
  return `${$t('share.manualInputLabel')} (${$t('common.example')}: ${currentPlaceholder.value})`
})

const canUseParam = (param) => {
  // インスタンス情報がある場合は常に表示（APIから取得済み）
  if (instanceInfo.value && instanceInfo.value.type !== 'unknown') {
    return instanceInfo.value.config?.availableParams?.includes(param) || false
  }
  // クエリパラメータがある場合も常に表示
  if (hasQueryParams.value) {
    return true
  }
  // サーバー名が入力されている場合も表示（API待機中）
  if (formData.instanceName.trim()) {
    return true
  }
  return false
}

// 統一されたエラーメッセージ表示の判定
const shouldShowErrorMessage = computed(() => {
  return instanceInfo.value && instanceInfo.value.type === 'unknown'
})

// Map error codes (from store / local validation) to i18n keys
const ERROR_MESSAGE_KEYS = {
  invalidServer: 'share.errors.invalidServer',
  unsupportedServer: 'share.errors.unsupportedServer',
  serviceDown: 'share.errors.serviceDown'
}

const getErrorMessage = computed(() => {
  const key = ERROR_MESSAGE_KEYS[instanceStore.error]
  if (key) {
    return $t(key)
  }
  return $t('share.unsupportedInstance')
})

// Methods
const getRandomServer = () => {
  const availableServers = placeholderServers.filter(server => server !== currentPlaceholder.value)
  return availableServers[Math.floor(Math.random() * availableServers.length)]
}

const typeText = async (targetText) => {
  isTyping.value = true
  const currentText = currentPlaceholder.value

  // 削除アニメーション（現在のテキストがある場合のみ）
  if (currentText) {
    for (let i = currentText.length; i >= 0; i--) {
      if (formData.instanceName.trim()) {
        isTyping.value = false
        return // 入力があったら中断
      }
      currentPlaceholder.value = currentText.substring(0, i)
      await new Promise(resolve => setTimeout(resolve, 30))
    }

    // 少し待つ
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  // タイピングアニメーション
  for (let i = 0; i <= targetText.length; i++) {
    if (formData.instanceName.trim()) {
      isTyping.value = false
      return // 入力があったら中断
    }
    currentPlaceholder.value = targetText.substring(0, i)
    await new Promise(resolve => setTimeout(resolve, 80))
  }

  isTyping.value = false
}

const startPlaceholderRotation = () => {
  // 入力フィールドが空の場合のみローテーション
  if (!formData.instanceName.trim()) {
    placeholderTimer = setInterval(async () => {
      if (!formData.instanceName.trim() && !isTyping.value) {
        const nextServer = getRandomServer()
        await typeText(nextServer)
      }
    }, 3000)
  }
}

const startInitialTyping = async () => {
  // 最初のサーバーをランダムに選択してタイピング開始
  const initialServer = placeholderServers[Math.floor(Math.random() * placeholderServers.length)]
  await typeText(initialServer)

  // タイピング完了後にローテーション開始
  startPlaceholderRotation()
}

const stopPlaceholderRotation = () => {
  if (placeholderTimer) {
    clearInterval(placeholderTimer)
    placeholderTimer = null
  }
  if (typingTimer) {
    clearTimeout(typingTimer)
    typingTimer = null
  }
  isTyping.value = false
}

const loadRememberedServer = () => {
  const saved = localStorage.getItem('lastUsedServer')
  if (saved) {
    rememberedServer.value = saved
    // 記憶されたサーバーをデフォルト選択
    selectedPresetInstance.value = saved
    // フォームにも設定して自動的にAPI呼び出し
    formData.instanceName = saved
    // 自動的にインスタンス情報を取得
    handleInstanceChange()
  }
}

const saveServerToHistory = (serverName) => {
  if (serverName && serverName.trim()) {
    localStorage.setItem('lastUsedServer', serverName.trim())
    rememberedServer.value = serverName.trim()
  }
}

const clearServerHistory = () => {
  localStorage.removeItem('lastUsedServer')
  rememberedServer.value = ''
  selectedPresetInstance.value = ''
}

const handlePresetSelection = () => {
  if (selectedPresetInstance.value) {
    formData.instanceName = selectedPresetInstance.value
    handleInstanceChange()
  }
}

const handleInputFocus = () => {
  stopPlaceholderRotation()
}

const handleInputBlur = () => {
  // ハンドル（@alice@mastodon.social）やプロフィールの URL を貼ったら、フォーカスが外れた時点で
  // 実際に使うホスト名に書き換えて見せる。入力中は書き換えない（"@alice@mast" が "mast" になるため）。
  // 取り出せないもの（ドットが無い）は、エラーが分かるようにそのまま残す
  const normalized = normalizeServerName(formData.instanceName)
  if (normalized.includes('.') && normalized !== formData.instanceName) {
    formData.instanceName = normalized
  }
  // ブラー時は値の変更チェックのみ（ローテーション制御なし）
  handleInstanceChange()
}

const handleInstanceChange = () => {
  // 入力があったらローテーションを停止
  if (formData.instanceName.trim()) {
    stopPlaceholderRotation()
  } else {
    // 入力が空になったらローテーション再開
    startPlaceholderRotation()
  }

  // 入力が変更された時点で古い結果を即座にクリア（空の場合のみ）
  if (!formData.instanceName.trim()) {
    instanceStore.currentInstance = null
    instanceStore.clearError()
  }

  // Cancel any ongoing request
  if (currentRequestController) {
    currentRequestController.abort()
    currentRequestController = null
  }

  // Clear existing timer
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // Set new timer with configurable delay
  debounceTimer = setTimeout(async () => {
    const trimmedInput = formData.instanceName.trim()

    if (trimmedInput) {
      // ホスト名が取り出せない（"https://" だけなど）ときは API に聞かない。
      // ドットの有無は見ない: API は bluesky・line・reddit のような別名を受け付け
      // （builtin_services.yml）、それ以外のドットの無い名前は unresolvable で断る
      if (!normalizeServerName(trimmedInput)) {
        // 不正なホスト名の場合はunknownタイプとして処理
        instanceStore.currentInstance = {
          name: trimmedInput,
          type: 'unknown',
          config: { name: 'unknown' }
        }
        instanceStore.error = 'invalidServer'
        return
      }

      // Create new abort controller for this request
      currentRequestController = new AbortController()

      try {
        await instanceStore.fetchInstanceInfo(trimmedInput)
      } catch (error) {
        // Ignore aborted requests
        if (error.name !== 'AbortError') {
          console.error('Instance fetch error:', error)
        }
      } finally {
        currentRequestController = null
      }
    }
  }, DEBOUNCE_DELAY)
}

const handleImageError = (event) => {
  event.target.style.display = 'none'
}

// Web Share API（OS の共有シート）。無いブラウザ（Firefox のデスクトップ版など）ではボタンを出さない
const canShareNatively = typeof navigator.share === 'function'

const shareWithOtherApps = async () => {
  const data = {}
  if (formData.text.trim()) data.text = formData.text.trim()
  if (formData.url.trim()) data.url = formData.url.trim()
  try {
    await navigator.share(data)
  } catch (error) {
    // AbortError: 共有シートを閉じただけ
    if (error.name !== 'AbortError') {
      console.error('Share failed:', error)
    }
  }
}

const handleSubmit = (openInNewTab = true) => {
  if (!formData.instanceName.trim()) {
    return
  }

  if (!instanceInfo.value || instanceInfo.value.type === 'unknown') {
    return
  }

  // サーバー履歴を保存（入力のままではなく、正規化した名前。大文字で入れても同じ候補になる）
  saveServerToHistory(instanceInfo.value.name)

  const shareUrl = instanceStore.generateShareUrl(
    instanceInfo.value.name,
    instanceInfo.value.type,
    {
      text: formData.text,
      url: formData.url,
      visibility: formData.visibility,
      hashtag: formData.hashtag
    }
  )

  if (shareUrl && shareUrl !== '/') {
    if (openInNewTab) {
      window.open(shareUrl, '_blank')
    } else {
      // 自動リダイレクトの場合は同じタブで遷移（ポップアップブロック回避）
      window.location.href = shareUrl
    }
  }
}

const startCountdown = () => {
  countdown.value = 2
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownTimer)
      handleSubmit(false) // 同じタブで遷移（ポップアップブロック回避）
    }
  }, 1000)
}

// Android の共有メニューから渡る title・text・url を、本文（t）と URL（s）に寄せる。
// 入れ方はアプリごとに違う: Chrome はページのタイトルを title に、URL を text に入れて url は空のことが多い。
// ほかのアプリは「本文 https://...」をまとめて text に入れる。text の中の最初の URL を URL の欄へ移し、
// 残りの文を本文にする（残りが空ならタイトルを本文にする）
const URL_IN_TEXT = /https?:\/\/\S+/
const fromShareTarget = (params) => {
  const str = (v) => (typeof v === 'string' ? v.trim() : '')
  const title = str(params.title)
  let text = str(params.text)
  let url = str(params.url)
  if (!url) {
    url = text.match(URL_IN_TEXT)?.[0] || ''
  }
  if (url) {
    text = text.replace(url, '').trim()
  }
  return { text: text || title, url }
}

const parseQueryParams = () => {
  const params = route.query

  // クエリパラメータが存在するかチェック
  const hasParams = !!(params.i || params.t || params.s || params.v || params.h || params.a ||
    params.title || params.text || params.url)
  hasQueryParams.value = hasParams

  // デバッグ用ログ
  console.log('Raw query params:', params)
  console.log('Has query params:', hasParams)

  // Map query parameters (すべてオプショナル)
  if (params.i) {
    const decoded = typeof params.i === 'string' ? decodeURIComponent(params.i) : params.i
    formData.instanceName = normalizeServerName(decoded)
    console.log('Instance name set to:', formData.instanceName)
  }
  if (params.t) {
    const decoded = typeof params.t === 'string' ? decodeURIComponent(params.t) : params.t
    formData.text = decoded
    console.log('Text set to:', formData.text)
  }
  if (params.s) {
    const decoded = typeof params.s === 'string' ? decodeURIComponent(params.s) : params.s
    formData.url = decoded
    console.log('URL set to:', formData.url)
  }
  if (params.v) {
    const decoded = typeof params.v === 'string' ? decodeURIComponent(params.v) : params.v
    formData.visibility = decoded
    console.log('Visibility set to:', formData.visibility)
  }
  if (params.h) {
    const decoded = typeof params.h === 'string' ? decodeURIComponent(params.h) : params.h
    formData.hashtag = decoded
    console.log('Hashtag set to:', formData.hashtag)
  }

  // Android の共有メニュー（manifest.webmanifest の share_target）から来たとき。t・s が無いときだけ使う
  if (!params.t && !params.s && (params.title || params.text || params.url)) {
    const shared = fromShareTarget(params)
    formData.text = shared.text
    formData.url = shared.url
  }

  // Auto-redirect functionality
  if (params.a && params.i) {
    autoRedirect.value = true
    isCheckingServer.value = true // API応答待ちの間「サーバーを確認中...」を表示
    console.log('Auto-redirect enabled')

    // Wait for instance info to be loaded, then start countdown
    const stopWatcher = watch(instanceInfo, (newInfo) => {
      if (newInfo && newInfo.type !== 'unknown') {
        isCheckingServer.value = false
        startCountdown()
        stopWatcher() // ウォッチャーを停止
      }
    }, { immediate: true })
  }
}

onMounted(() => {
  // 前回使用したサーバーを読み込み
  loadRememberedServer()

  // 初期タイピングアニメーション開始
  startInitialTyping()

  parseQueryParams()

  if (formData.instanceName) {
    handleInstanceChange()
  }

  // ルートのクエリパラメータ変更を監視
  watch(() => route.query, () => {
    parseQueryParams()
    if (formData.instanceName) {
      handleInstanceChange()
    }
  }, { deep: true })
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  if (placeholderTimer) {
    clearInterval(placeholderTimer)
  }
  if (typingTimer) {
    clearTimeout(typingTimer)
  }
  if (currentRequestController) {
    currentRequestController.abort()
  }
})
</script>

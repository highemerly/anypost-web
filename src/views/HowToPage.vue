<template>
  <div class="max-w-3xl mx-auto px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
    <!--
      Two audiences: people who share the page they are reading (from a phone or a PC), and people who
      put a share button on their own site. A tab picks one, and each tab lists every method as a
      one-line row, so on a phone all the choices fit in the first screen. A row opens its details in
      place (one at a time). The URL hash names a tab (#share, #embed) or a method (#ios, #android,
      #bookmarklet, #button, #link), so other pages can link to one directly. Share methods split their
      steps into setup (once) and use (each time): HowToPhase.vue.
    -->
    <div class="text-center mb-5">
      <h1 class="text-2xl sm:text-3xl font-extrabold text-foreground">
        {{ $t('howto.title') }}
      </h1>
    </div>

    <div role="tablist" class="grid grid-cols-2 gap-1 p-1 mb-3 bg-track rounded-lg">
      <button
        v-for="t in TABS"
        :id="`tab-${t}`"
        :key="t"
        type="button"
        role="tab"
        :aria-selected="tab === t"
        :aria-controls="`panel-${t}`"
        class="px-2 py-2.5 rounded-md text-sm sm:text-base font-semibold transition-colors"
        :class="tab === t ? 'bg-raised text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'"
        @click="selectTab(t)"
      >
        <!-- A zero-width space in the label marks where it may wrap; each part stays whole, so a Japanese word is not cut -->
        <span v-for="part in $t(`howto.tabs.${t}.label`).split('\u200b')" :key="part" class="inline-block">{{ part }}</span>
      </button>
    </div>
    <!-- Where you can post: a few service names in the description are the link, so it adds no line on a phone.
         A link, not a button, so that it wraps with the text. A click opens the same dialog as on the share page;
         opened in a new tab, it is the services page -->
    <i18n-t :keypath="`howto.tabs.${tab}.description`" tag="p" class="mb-4 text-sm text-subtle" scope="global">
      <template #services>
        <a
          href="/services"
          class="text-link underline underline-offset-2 hover:text-link-hover"
          aria-haspopup="dialog"
          @click.prevent="servicesDialog?.open()"
        >{{ $t('howto.tabs.servicesLink') }}</a>
      </template>
    </i18n-t>

    <div
      v-for="t in TABS"
      v-show="tab === t"
      :id="`panel-${t}`"
      :key="t"
      role="tabpanel"
      :aria-labelledby="`tab-${t}`"
      class="bg-card rounded-lg shadow-sm divide-y divide-border"
    >
      <section v-for="m in METHODS[t]" :id="m.key" :key="m.key">
        <h2>
          <button
            type="button"
            class="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted transition-colors"
            :aria-expanded="opened === m.key"
            :aria-controls="`detail-${m.key}`"
            @click="toggle(m.key)"
          >
            <span class="shrink-0 flex items-center justify-center h-10 w-10 rounded-md text-white" :class="m.color">
              <component :is="m.icon" class="h-5 w-5" aria-hidden="true" />
            </span>
            <span class="grow min-w-0">
              <span class="flex items-center gap-2">
                <span class="font-semibold text-foreground">{{ $t(`howto.methods.${m.key}.title`) }}</span>
                <span
                  v-if="m.key === deviceMethod"
                  class="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200"
                >
                  {{ $t('howto.thisDevice') }}
                </span>
              </span>
              <span class="block text-sm text-subtle">{{ $t(`howto.methods.${m.key}.summary`) }}</span>
            </span>
            <ChevronDownIcon
              class="shrink-0 h-5 w-5 text-faint transition-transform"
              :class="{ 'rotate-180': opened === m.key }"
              aria-hidden="true"
            />
          </button>
        </h2>

        <div v-show="opened === m.key" :id="`detail-${m.key}`" class="px-4 pb-6 pt-2 sm:pl-17">
          <!--
            iPhone / iPad: a shortcut in the Shortcuts app shows up in the share sheet. Safari has no
            Web Share Target, so this is the way to share from the share button on iOS. The shortcut
            lives in iCloud (made on an iPhone, not kept in this repository); it opens
            /share?i=<server>&s=<url>&t=<page title>&a=1. It remembers the last server with the
            storage actions that came in iOS 27, so it needs iOS 27 or later. The page title comes
            from Safari's web page; other apps (Chrome) pass only the URL, so the shortcut loads the
            page to read its title, and iOS asks once per site whether to allow that.
          -->
          <template v-if="m.key === 'ios'">
            <p class="text-muted-foreground mb-5">{{ $t('howto.ios.description') }}</p>
            <div class="space-y-6">
              <HowToPhase method="ios" phase="setup">
                <a
                  :href="IOS_SHORTCUT_URL"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center px-5 py-2.5 mt-3 rounded-md text-white font-medium bg-blue-600 hover:bg-blue-700 transition-colors"
                >
                  {{ $t('howto.ios.addButton') }}
                </a>
                <p class="mt-2 text-sm text-subtle">{{ $t('howto.ios.notes.requirement') }}</p>
              </HowToPhase>
              <HowToPhase method="ios" phase="use">
                <ul class="mt-3 list-disc pl-5 space-y-1 text-sm text-subtle">
                  <li>{{ $t('howto.ios.notes.login') }}</li>
                  <li>{{ $t('howto.ios.notes.title') }}</li>
                </ul>
              </HowToPhase>
            </div>
          </template>

          <!--
            Android: once AnyPost is installed from Chrome ("Add to Home screen" / "Install app"), the
            share_target in public/manifest.webmanifest puts it in the share menu. Shares open
            /share?title=&text=&url= (ShareApp.vue sorts them into the text and URL fields).
          -->
          <template v-else-if="m.key === 'android'">
            <p class="text-muted-foreground mb-5">{{ $t('howto.android.description') }}</p>
            <div class="space-y-6">
              <HowToPhase method="android" phase="setup" />
              <HowToPhase method="android" phase="use" />
            </div>
          </template>

          <!-- One bookmarklet: with a server it skips choosing one (i=...&a=1), without it asks each time -->
          <template v-else-if="m.key === 'bookmarklet'">
            <p class="text-muted-foreground mb-5">{{ $t('howto.bookmarklet.description') }}</p>
            <div class="space-y-6">
              <HowToPhase method="bookmarklet" phase="setup">
                <template #before>
                  <div class="mb-3">
                    <div class="flex items-baseline justify-between mb-1">
                      <label for="server-input" class="block text-sm font-medium text-body">
                        {{ $t('howto.bookmarklet.serverLabel') }}
                      </label>
                      <button
                        type="button"
                        class="inline-flex items-center text-xs text-link hover:text-link-hover hover:underline"
                        aria-haspopup="dialog"
                        @click="servicesDialog?.open()"
                      >
                        <svg class="h-3.5 w-3.5 mr-1" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
                        </svg>
                        {{ $t('share.viewSupportedServices') }}
                      </button>
                    </div>
                    <input
                      id="server-input"
                      v-model="customServerName"
                      type="text"
                      inputmode="url"
                      autocapitalize="off"
                      autocorrect="off"
                      autocomplete="off"
                      spellcheck="false"
                      :placeholder="$t('howto.bookmarklet.serverPlaceholder')"
                      class="w-full px-3 py-2 bg-card border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p class="mt-1 text-xs text-subtle">{{ $t('howto.bookmarklet.serverHelp') }}</p>
                  </div>
                  <div class="bg-muted rounded-lg p-3 mb-3">
                    <label for="bookmarklet-code" class="block text-sm font-medium text-body mb-2">
                      {{ $t('howto.bookmarklet.codeLabel') }}
                    </label>
                    <div class="relative">
                      <textarea
                        id="bookmarklet-code"
                        :value="bookmarkletCode"
                        readonly
                        rows="4"
                        class="w-full px-3 py-2 pr-20 border border-input rounded-md bg-card text-xs font-mono"
                      ></textarea>
                      <button
                        type="button"
                        class="absolute top-2 right-2 px-3 py-1 text-xs bg-blue-600 text-white rounded-sm hover:bg-blue-700 transition-colors"
                        @click="copy(bookmarkletCode)"
                      >
                        {{ $t('common.copy') }}
                      </button>
                    </div>
                  </div>
                </template>
                <p class="mt-3 text-sm text-subtle">{{ $t('howto.bookmarklet.setup.mobile') }}</p>
              </HowToPhase>
              <HowToPhase method="bookmarklet" phase="use">
                <p class="mt-3 text-sm text-subtle">{{ $t('howto.bookmarklet.use.mobile') }}</p>
              </HowToPhase>
            </div>
          </template>

          <template v-else-if="m.key === 'button'">
            <p class="text-muted-foreground mb-4">{{ $t('howto.website.shareButton.description') }}</p>
            <!-- A div, not a <button>: the preview contains the design's own <a> -->
            <div role="radiogroup" :aria-label="$t('howto.website.designSelection')" class="space-y-4">
              <div v-for="group in DESIGN_GROUPS" :key="group.key">
                <p class="mb-2 text-xs font-medium text-subtle">{{ $t(`howto.website.groups.${group.key}`) }}</p>
                <!-- The logos are other services' trademarks: say what they may be used for -->
                <i18n-t
                  v-if="group.key === 'logos'"
                  keypath="howto.website.logosNote"
                  tag="p"
                  class="-mt-1 mb-2 text-xs text-subtle"
                  scope="global"
                >
                  <template #link>
                    <router-link to="/services#license" class="text-link underline underline-offset-2 hover:text-link-hover">{{ $t('services.license.title') }}</router-link>
                  </template>
                </i18n-t>
                <div class="grid grid-cols-1 gap-2">
                  <!--
                    One box per design. The top is the radio (name and preview); the selected design's
                    settings and its HTML open below it, in the same box. They sit outside the radio so
                    that its Space/Enter keys and clicks stay out of the text field and the buttons.
                  -->
                  <div
                    v-for="key in group.designs"
                    :key="key"
                    class="border rounded-lg transition-colors"
                    :class="selectedDesign === key ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40' : 'border-border'"
                  >
                    <div
                      role="radio"
                      tabindex="0"
                      :aria-checked="selectedDesign === key"
                      class="p-3 rounded-lg cursor-pointer transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500"
                      :class="{ 'hover:bg-muted': selectedDesign !== key }"
                      @click="selectedDesign = key"
                      @keydown.enter.prevent="selectedDesign = key"
                      @keydown.space.prevent="selectedDesign = key"
                    >
                      <!-- Phones: the preview under the name (the icon bar is too wide to sit beside it) -->
                      <div class="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <p class="min-w-0 font-medium text-foreground">{{ $t(`howto.website.designs.${key}.name`) }}</p>
                        <!-- Preview only: inert so its link is neither clicked nor focused from here -->
                        <div class="shrink-0 max-w-full overflow-hidden" inert v-html="designCode(key)"></div>
                      </div>
                    </div>
                    <div v-if="selectedDesign === key" class="px-3 pb-3 space-y-3">
                      <!-- Every design with text: what the button says -->
                      <div v-if="LABEL_OF[key]">
                        <label for="button-label" class="block mb-1 text-sm font-medium text-body">{{ $t('howto.website.labelInput') }}</label>
                        <input
                          id="button-label"
                          v-model="selectedLabel"
                          type="text"
                          maxlength="30"
                          autocomplete="off"
                          class="w-full sm:w-64 px-3 py-2 bg-card border border-input rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <!-- The logo designs: which service icons the button shows -->
                      <div v-if="ICON_LIST_OF[key]">
                        <p id="icon-picker-label" class="mb-1 text-sm font-medium text-body">{{ $t('howto.website.iconSelection') }}</p>
                        <div role="group" aria-labelledby="icon-picker-label" class="flex flex-wrap gap-2">
                          <button
                            v-for="icon in SHARE_BUTTON_ICONS"
                            :key="icon.key"
                            type="button"
                            :aria-pressed="pickedIcons[ICON_LIST_OF[key]].includes(icon.key)"
                            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-sm transition-colors"
                            :class="pickedIcons[ICON_LIST_OF[key]].includes(icon.key)
                              ? 'border-blue-500 bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200'
                              : 'border-input bg-card text-muted-foreground hover:bg-muted'"
                            @click="togglePickedIcon(ICON_LIST_OF[key], icon.key)"
                          >
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icon.path" /></svg>
                            {{ icon.name }}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label for="button-code" class="block mb-1 text-sm font-medium text-body">
                          {{ $t('howto.website.shareButton.codeLabel') }}
                        </label>
                        <div class="relative">
                          <textarea
                            id="button-code"
                            :value="currentShareButtonCode"
                            readonly
                            rows="5"
                            class="w-full px-3 py-2 pr-20 border border-input rounded-md bg-card text-xs font-mono"
                          ></textarea>
                          <button
                            type="button"
                            class="absolute top-2 right-2 px-3 py-1 text-xs bg-blue-600 text-white rounded-sm hover:bg-blue-700 transition-colors"
                            @click="copy(currentShareButtonCode)"
                          >
                            {{ $t('common.copy') }}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>

          <template v-else-if="m.key === 'link'">
            <p class="text-muted-foreground mb-4">{{ $t('howto.developer.description') }}</p>
            <div class="overflow-x-auto mb-4">
              <table class="min-w-full divide-y divide-border text-sm">
                <thead class="bg-muted">
                  <tr>
                    <th class="px-3 py-2 text-left text-xs font-medium text-subtle">{{ $t('howto.developer.table.parameter') }}</th>
                    <th class="px-3 py-2 text-left text-xs font-medium text-subtle">{{ $t('howto.developer.table.description') }}</th>
                    <th class="px-3 py-2 text-left text-xs font-medium text-subtle">{{ $t('howto.developer.table.example') }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  <tr v-for="param in queryParameters" :key="param.name">
                    <td class="px-3 py-2 font-mono text-foreground">{{ param.name }}</td>
                    <td class="px-3 py-2 text-muted-foreground">{{ $t(`howto.developer.parameters.${param.key}`) }}</td>
                    <td class="px-3 py-2 font-mono text-subtle whitespace-nowrap">{{ param.example }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h3 class="text-sm font-semibold text-foreground mb-2">{{ $t('howto.developer.samples.title') }}</h3>
            <div class="space-y-3 mb-4">
              <div v-for="sample in sampleUrls" :key="sample.url">
                <p class="text-sm text-body mb-1">{{ sample.title }}</p>
                <div class="relative">
                  <code class="block p-3 pr-20 bg-muted border border-border rounded-sm text-xs break-all">{{ sample.url }}</code>
                  <button
                    type="button"
                    class="absolute top-2 right-2 px-2 py-1 text-xs bg-blue-600 text-white rounded-sm hover:bg-blue-700 transition-colors"
                    @click="copy(sample.url)"
                  >
                    {{ $t('common.copy') }}
                  </button>
                </div>
              </div>
            </div>
            <div class="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg p-3">
              <h3 class="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">{{ $t('howto.developer.notes.title') }}</h3>
              <ul class="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <li>{{ $t('howto.developer.notes.optional') }}</li>
                <li>{{ $t('howto.developer.notes.compatibility') }} {{ $t('howto.developer.notes.mastodonExample') }}</li>
                <li>{{ $t('howto.developer.notes.visibility') }}</li>
              </ul>
            </div>
          </template>
        </div>
      </section>
    </div>
    <!-- Trying it needs no setup: the share page takes a pasted URL or text -->
    <div class="mt-10 text-center">
      <p class="mb-3 text-sm text-muted-foreground">{{ $t('howto.tryIt') }}</p>
      <router-link
        to="/share"
        class="inline-flex items-center justify-center px-8 py-3 rounded-md text-white font-medium bg-blue-600 hover:bg-blue-700 transition-colors"
      >
        {{ $t('top.hero.cta') }}
      </router-link>
    </div>

    <SupportedServicesDialog ref="servicesDialog" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  BookmarkIcon,
  ChevronDownIcon,
  CodeBracketIcon,
  CursorArrowRaysIcon,
  DevicePhoneMobileIcon
} from '@heroicons/vue/24/outline'
import HowToPhase from '../components/HowToPhase.vue'
import SupportedServicesDialog from '../components/SupportedServicesDialog.vue'
import { SHARE_BUTTON_ICONS } from '../data/shareButtonIcons'
import { normalizeServerName } from '../utils/serverName'

const { t: $t } = useI18n()

// Tabs and the methods listed in each (order = order on the page)
const TABS = ['share', 'embed']
const METHODS = {
  share: [
    { key: 'ios', icon: DevicePhoneMobileIcon, color: 'bg-gray-800' },
    { key: 'android', icon: DevicePhoneMobileIcon, color: 'bg-emerald-600' },
    { key: 'bookmarklet', icon: BookmarkIcon, color: 'bg-blue-500' }
  ],
  embed: [
    { key: 'button', icon: CursorArrowRaysIcon, color: 'bg-green-500' },
    { key: 'link', icon: CodeBracketIcon, color: 'bg-purple-500' }
  ]
}
const tabOf = (key) => TABS.find((t) => t === key || METHODS[t].some((m) => m.key === key))

const tab = ref('share')
const opened = ref(null)
const servicesDialog = ref(null)

// Keep the hash in step without going through the router: a router navigation would run
// scrollBehavior and jump to the element on every toggle
const setHash = (hash) => {
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${hash}`)
}

const selectTab = (t) => {
  tab.value = t
  opened.value = null
  setHash(t)
}

const toggle = (key) => {
  opened.value = opened.value === key ? null : key
  setHash(opened.value || tab.value)
}

// The method for the device in hand gets a "this device" badge. Order stays the same, so every
// choice is still in view. iPadOS reports itself as a Mac; a touch screen tells them apart.
const detectDeviceMethod = () => {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'bookmarklet'
}
const deviceMethod = ref(null)

onMounted(() => {
  deviceMethod.value = detectDeviceMethod()
  const hash = decodeURIComponent(window.location.hash.slice(1))
  const t = tabOf(hash)
  if (t) {
    tab.value = t
    if (hash !== t) opened.value = hash
  }
})

// iCloud link to the "anypostで共有" shortcut. Re-sharing an edited shortcut gives a new link.
const IOS_SHORTCUT_URL = 'https://www.icloud.com/shortcuts/27cd21046ceb49feb1dad76de2a404cc'

const currentHost = computed(() => {
  return window.location.host === 'localhost:8080' ? 'http://localhost:8080' : 'https://anypost.dev'
})

// One bookmarklet. With a server it goes straight to that server's post screen (i=...&a=1);
// without one, the share page asks (and remembers the last server).
const customServerName = ref('')

const bookmarkletCode = computed(() => {
  const host = currentHost.value
  const serverName = normalizeServerName(customServerName.value)
  const server = serverName ? `+'&i=${encodeURIComponent(serverName)}&a=1'` : ''
  return `javascript:window.open('${host}/share?s='+encodeURIComponent(location.href)+'&t='+encodeURIComponent(document.title)${server}, '', 'width=500,height=750')`
})

// Share button designs, in three groups: general buttons, a button that names where you can post,
// and buttons that show their logos. Order = order on the page. Each design is a function from the host, the text
// on the button and the picked icons to the HTML people paste. A button keeps its usual width as a
// min-width and widens when a longer text or more icons need the room.
const DESIGN_GROUPS = [
  { key: 'general', designs: ['standard', 'orange', 'compact'] },
  { key: 'names', designs: ['serviceNames'] },
  { key: 'logos', designs: ['iconsLight', 'iconsDark', 'iconBar'] }
]

// The text on the button: "Share" on most, "Post" over the scrolling service names, "Share!" on
// the icon buttons (the icon bar has no text). Each kind keeps its own edits.
// Until someone edits it, it is the page language's word (howto.website.labels). It goes into HTML
// that people paste (and into the preview's v-html), so it is escaped.
const LABEL_OF = {
  standard: 'share',
  serviceNames: 'post',
  orange: 'share',
  compact: 'share',
  iconsLight: 'shareExclaimed',
  iconsDark: 'shareExclaimed'
}
const editedLabels = ref({})
const labelOf = (kind) => editedLabels.value[kind] ?? $t(`howto.website.labels.${kind}`)
const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Service icons as inline <svg>s (SHARE_BUTTON_ICONS), in the order picked
const ICON_PATHS = Object.fromEntries(SHARE_BUTTON_ICONS.map((icon) => [icon.key, icon.path]))
const iconSvgs = (keys, size, color) =>
  keys
    .map((key) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" style="vertical-align: middle;"><path d="${ICON_PATHS[key]}"/></svg>`)
    .join('')

const DESIGNS = {
  // "Share" and "via anypost.dev" on blue. Japanese and other text beyond printable ASCII looks
  // bigger than Latin letters at the same size, so it gets a smaller font.
  standard: (host, label) =>
    `<div style="background: #357AFF; min-width: 130px; white-space: nowrap; height: 45px; display: inline-block; padding: 6px; margin: 4px 6px; border-radius: 5px; text-align: center; line-height: 7px; font-family: Avenir, Helvetica,Arial,sans-serif;"><a href="${host}/share" onclick="window.open(this.href+'?s='+location.href+'&t='+document.title, '', 'width=500,height=750'); return false;" style="color: #ffffff; text-decoration-line: none;"><div style="font-size: ${/[^ -~]/.test(label) ? 20 : 25}px; display: flex; align-items: center; justify-content: center;"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style="margin-right: 4px; vertical-align: middle;"><path fill-rule="evenodd" d="M11.47 2.47a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06l-3.22-3.22V16.5a.75.75 0 0 1-1.5 0V4.81L8.03 8.03a.75.75 0 0 1-1.06-1.06l4.5-4.5ZM3 15.75a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z" clip-rule="evenodd"/></svg>${label}</div><div style="font-size: 12.5px; display: flex; align-items: center; justify-content: center; padding-top: 4px">via anypost.dev</div></a></div>`,
  // The standard blue, with the supported services' names scrolling under "Share" (the names are
  // written into the HTML; a CSS animation moves through them)
  serviceNames: (host, label) =>
    `<style>@keyframes anypost-rot{0%,6%{transform:translateY(0)}7.7%,13.7%{transform:translateY(-14px)}15.4%,21.4%{transform:translateY(-28px)}23.1%,29.1%{transform:translateY(-42px)}30.8%,36.8%{transform:translateY(-56px)}38.5%,44.5%{transform:translateY(-70px)}46.2%,52.2%{transform:translateY(-84px)}53.8%,59.8%{transform:translateY(-98px)}61.5%,67.5%{transform:translateY(-112px)}69.2%,75.2%{transform:translateY(-126px)}76.9%,82.9%{transform:translateY(-140px)}84.6%,90.6%{transform:translateY(-154px)}92.3%,98.3%{transform:translateY(-168px)}100%{transform:translateY(-182px)}}</style><div style="background: #357AFF; min-width: 130px; white-space: nowrap; height: 45px; display: inline-block; padding: 6px; margin: 4px 3px; border-radius: 5px; text-align: center; font-family: Avenir, Helvetica,Arial,sans-serif;"><a href="${host}/share" onclick="window.open(this.href+'?s='+location.href+'&t='+document.title, '', 'width=500,height=750'); return false;" style="color: #ffffff; text-decoration: none; display: flex; flex-direction: column; justify-content: center; height: 100%;"><div style="font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; line-height: 1.1;"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style="margin-right: 4px; vertical-align: middle;"><path fill-rule="evenodd" d="M11.47 2.47a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06l-3.22-3.22V16.5a.75.75 0 0 1-1.5 0V4.81L8.03 8.03a.75.75 0 0 1-1.06-1.06l4.5-4.5ZM3 15.75a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z" clip-rule="evenodd"/></svg>${label}</div><div style="font-size: 11px; opacity: 0.95; display: flex; align-items: center; justify-content: center; margin-top: 2px;">→&nbsp;<span style="display: inline-block; height: 14px; overflow: hidden; vertical-align: bottom;"><span style="display: block; animation: anypost-rot 26s infinite;"><span style="display: block; height: 14px; line-height: 14px;">Mastodon</span><span style="display: block; height: 14px; line-height: 14px;">WhatsApp</span><span style="display: block; height: 14px; line-height: 14px;">X</span><span style="display: block; height: 14px; line-height: 14px;">Threads</span><span style="display: block; height: 14px; line-height: 14px;">Misskey</span><span style="display: block; height: 14px; line-height: 14px;">Reddit</span><span style="display: block; height: 14px; line-height: 14px;">Facebook</span><span style="display: block; height: 14px; line-height: 14px;">Pleroma</span><span style="display: block; height: 14px; line-height: 14px;">Telegram</span><span style="display: block; height: 14px; line-height: 14px;">Lemmy</span><span style="display: block; height: 14px; line-height: 14px;">LINE</span><span style="display: block; height: 14px; line-height: 14px;">Bluesky</span><span style="display: block; height: 14px; line-height: 14px;">diaspora</span><span style="display: block; height: 14px; line-height: 14px;">Mastodon</span></span></span></div></a></div>`,
  orange: (host, label) =>
    `<div style="background: linear-gradient(45deg, #ed8936 0%, #f56500 100%); min-width: 125px; white-space: nowrap; height: 44px; display: inline-block; padding: 6px; margin: 4px 6px; border-radius: 12px; text-align: center; box-shadow: 0 3px 10px rgba(237, 137, 54, 0.4); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;"><a href="${host}/share" onclick="window.open(this.href+'?s='+location.href+'&t='+document.title, '', 'width=500,height=750'); return false;" style="color: #ffffff; text-decoration: none; display: flex; flex-direction: column; justify-content: center; height: 100%;"><div style="font-size: 16px; font-weight: 700; display: flex; align-items: center; justify-content: center; margin-bottom: 1px;"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style="margin-right: 4px; vertical-align: middle;"><path fill-rule="evenodd" d="M11.47 2.47a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06l-3.22-3.22V16.5a.75.75 0 0 1-1.5 0V4.81L8.03 8.03a.75.75 0 0 1-1.06-1.06l4.5-4.5ZM3 15.75a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z" clip-rule="evenodd"/></svg>${label}</div><div style="font-size: 10px; opacity: 0.95;">anypost.dev</div></a></div>`,
  compact: (host, label) =>
    `<div style="background: #2d3748; min-width: 100px; white-space: nowrap; height: 35px; display: inline-block; padding: 4px; margin: 4px 6px; border-radius: 4px; text-align: center; border: 1px solid #4a5568; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;"><a href="${host}/share" onclick="window.open(this.href+'?s='+location.href+'&t='+document.title, '', 'width=500,height=750'); return false;" style="color: #e2e8f0; text-decoration: none; display: flex; align-items: center; justify-content: center; height: 100%;"><svg width="14" height="14" style="margin-right: 6px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg><span style="font-size: 14px; font-weight: 500;">${label}</span></a></div>`,
  // The text over the icons and a "+" (there are more services than icons)
  iconsLight: (host, label, keys) => {
    const icons = iconSvgs(keys, 13, '#1a202c')
    return `<div style="background: #ffffff; min-width: 100px; white-space: nowrap; height: 44px; display: inline-block; padding: 4px 4px; margin: 4px 6px; border-radius: 8px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.12); border: 1px solid #e2e8f0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing: border-box;"><a href="${host}/share" onclick="window.open(this.href+'?s='+location.href+'&t='+document.title, '', 'width=500,height=750'); return false;" style="color: #1a202c; text-decoration: none; display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%;"><div style="font-size: 11px; font-weight: 600; margin-bottom: 2px;">${label}</div><div style="display: flex; align-items: center; justify-content: center; gap: 5px;">${icons}<span style="font-size: 13px; font-weight: 700; color: #1a202c; margin-left: 1px;">+</span></div></a></div>`
  },
  iconsDark: (host, label, keys) => {
    const icons = iconSvgs(keys, 13, '#ffffff')
    return `<div style="background: #1a202c; min-width: 100px; white-space: nowrap; height: 44px; display: inline-block; padding: 4px 4px; margin: 4px 6px; border-radius: 8px; text-align: center; box-shadow: 0 3px 10px rgba(0,0,0,0.25); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing: border-box;"><a href="${host}/share" onclick="window.open(this.href+'?s='+location.href+'&t='+document.title, '', 'width=500,height=750'); return false;" style="color: #ffffff; text-decoration: none; display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%;"><div style="font-size: 11px; font-weight: 600; margin-bottom: 2px;">${label}</div><div style="display: flex; align-items: center; justify-content: center; gap: 5px;">${icons}<span style="font-size: 13px; font-weight: 700; color: #ffffff; margin-left: 1px;">+</span></div></a></div>`
  },
  // A share icon and then the service icons, in one row, with no text. No min-width: as wide as the
  // icons, so a bar with two icons is short
  iconBar: (host, label, keys) => {
    const icons = iconSvgs(keys, 14, '#ffffff')
    return `<div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); white-space: nowrap; height: 38px; display: inline-block; padding: 4px 24px; margin: 4px 6px; border-radius: 20px; text-align: center; box-shadow: 0 3px 12px rgba(240, 147, 251, 0.4); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing: border-box;"><a href="${host}/share" onclick="window.open(this.href+'?s='+location.href+'&t='+document.title, '', 'width=500,height=750'); return false;" style="color: #ffffff; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 8px; height: 100%;"><svg width="14" height="14" fill="none" stroke="#ffffff" viewBox="0 0 24 24" style="vertical-align: middle;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>${icons}</a></div>`
  }
}

// Picked icons. Light and dark share one list; the bar has its own.
const ICON_LIST_OF = { iconsLight: 'icons', iconsDark: 'icons', iconBar: 'iconBar' }
// Not Facebook, WhatsApp or LINE by default: their brand rules forbid recoloring their logos, and
// these buttons draw every logo in one color. They stay in the choices.
const pickedIcons = ref({
  icons: ['mastodon', 'misskey', 'pleroma'],
  iconBar: ['x', 'mastodon', 'misskey', 'bluesky', 'threads', 'telegram']
})

// Tap to add one at the end, tap again to take it off (at least one stays)
const togglePickedIcon = (list, key) => {
  const keys = pickedIcons.value[list]
  const i = keys.indexOf(key)
  if (i === -1) keys.push(key)
  else if (keys.length > 1) keys.splice(i, 1)
}

// Credits for the picked logos that need one (see shareButtonIcons.js), as HTML comments before the button
const ICON_CREDITS = Object.fromEntries(SHARE_BUTTON_ICONS.filter((icon) => icon.credit).map((icon) => [icon.key, icon.credit]))
const creditComments = (keys) =>
  keys
    .filter((key) => ICON_CREDITS[key])
    .map((key) => `<!-- ${ICON_CREDITS[key]} -->\n`)
    .join('')

const designCode = (key) => {
  const label = LABEL_OF[key] ? escapeHtml(labelOf(LABEL_OF[key])) : ''
  const keys = ICON_LIST_OF[key] ? pickedIcons.value[ICON_LIST_OF[key]] : []
  return creditComments(keys) + DESIGNS[key](currentHost.value, label, keys)
}

const selectedDesign = ref('standard')
const selectedLabel = computed({
  get: () => labelOf(LABEL_OF[selectedDesign.value]),
  set: (text) => {
    editedLabels.value[LABEL_OF[selectedDesign.value]] = text
  }
})
const currentShareButtonCode = computed(() => designCode(selectedDesign.value))

const queryParameters = ref([
  { name: 't', key: 'text', example: 'Hello World' },
  { name: 's', key: 'url', example: 'https://example.com' },
  { name: 'i', key: 'instance', example: 'mastodon.social' },
  { name: 'v', key: 'visibility', example: 'public' },
  { name: 'h', key: 'hashtag', example: 'anypost' },
  { name: 'a', key: 'autoRedirect', example: '1' }
])

const sampleUrls = computed(() => {
  const host = currentHost.value
  return [
    {
      title: $t('howto.developer.samples.basic'),
      url: `${host}/share?t=anypost%20can%20share%20to%20anywhere!&s=https://example.com/`
    },
    {
      title: $t('howto.developer.samples.withInstance'),
      url: `${host}/share?t=anypost%20can%20share%20to%20anywhere!&s=https://example.com/&v=unlisted&i=mastodon.social`
    },
    {
      title: $t('howto.developer.samples.autoRedirect'),
      url: `${host}/share?t=Hello%20AnyPost!&s=https://anypost.dev&i=mstdn.jp&a=1`
    }
  ]
})

const copy = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    alert($t('common.copied'))
  } catch (err) {
    console.error('Failed to copy: ', err)
  }
}
</script>

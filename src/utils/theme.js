// テーマ（ライト / ダーク / システム）の解決ロジック。
//
// 設定は localStorage に置く（言語の設定と同じ）。サーバーには何も送らない。
// 最初の適用は index.html の <head> で同期実行するスクリプト（THEME_INIT_SCRIPT。vite.config.mjs が
// ビルド時に差し込む）が済ませる。Vue が起動してから付けると、一瞬ライトで描画されてからダークに変わる。
// このファイルは vite.config.mjs からも読むので、ブラウザ専用の API や '@/' の import を書かないこと

export const THEME_STORAGE_KEY = 'theme'

export const THEME_PREFERENCES = ['light', 'dark', 'system']

// 既定は OS の配色設定に従う。色はすべて tailwind.css のトークン（bg-card、text-foreground など）を
// 通しているのでダークでも崩れない。text-gray-900 や bg-white を直書きすると、OS がダークの人にだけ
// 白い面や読めない文字が出る
export const DEFAULT_THEME_PREFERENCE = 'system'

// ブラウザの UI（Android の Chrome のアドレスバーなど）の色。ヘッダー（bg-card）に合わせる
export const THEME_COLORS = { light: '#ffffff', dark: '#111827' }

export const normalizeThemePreference = (value) =>
  THEME_PREFERENCES.includes(value) ? value : DEFAULT_THEME_PREFERENCE

// prefersDark: matchMedia('(prefers-color-scheme: dark)').matches
export const resolveTheme = (preference, prefersDark) =>
  preference === 'system' ? (prefersDark ? 'dark' : 'light') : preference

// 解決済みのテーマ（'light' | 'dark'）を <html> と theme-color に反映する。
// color-scheme はフォーム部品やスクロールバーの色を合わせるため
export const applyResolvedTheme = (theme, doc = document) => {
  const root = doc.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

// <head> で同期実行するスクリプト。上の関数と同じことをする（ここからは import できないので書き下す）。
// 将来 CSP を入れるときは、このスクリプトをハッシュ（script-src 'sha256-…'）で許可すること
export const THEME_INIT_SCRIPT = `(function(){try{
var p=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
if(${JSON.stringify(THEME_PREFERENCES)}.indexOf(p)<0)p=${JSON.stringify(DEFAULT_THEME_PREFERENCE)};
var d=p==='dark'||(p==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
var e=document.documentElement;
e.classList.toggle('dark',d);
e.style.colorScheme=d?'dark':'light';
var m=document.querySelector('meta[name="theme-color"]');
if(m)m.setAttribute('content',d?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)});
}catch(_){}})();`

export type ThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'theme_mode'

export function useTheme() {
  const mode = useState<ThemeMode>('theme_mode', () => 'light')
  const isDark = computed(() => mode.value === 'dark')

  function applyTheme(next: ThemeMode) {
    if (!import.meta.client) return
    const root = document.documentElement
    if (next === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }

    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', next === 'dark' ? '#0b1120' : '#109594')
    }
  }

  function setTheme(next: ThemeMode) {
    mode.value = next
    if (import.meta.client) {
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {}
      applyTheme(next)
    }
  }

  function toggleTheme() {
    setTheme(mode.value === 'dark' ? 'light' : 'dark')
  }

  function initTheme() {
    if (!import.meta.client) return
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      mode.value = saved === 'dark' ? 'dark' : 'light'
    } catch {
      mode.value = 'light'
    }
    applyTheme(mode.value)
  }

  return {
    mode,
    isDark,
    setTheme,
    toggleTheme,
    initTheme,
  }
}

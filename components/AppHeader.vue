<template>
  <header class="bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between sticky top-0 z-30 transition-colors">
    <div class="min-w-0 flex-1">
      <h1 class="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">{{ title }}</h1>
      <p v-if="branchLabel" class="text-xs text-gray-400 dark:text-slate-400 mt-0.5">{{ branchLabel }}</p>
    </div>
    <div class="flex items-center gap-1 shrink-0">
      <button
        type="button"
        @click="toggleTheme"
        :aria-label="isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'"
        :title="isDark ? 'Mode Terang' : 'Mode Gelap'"
        class="p-1.5 text-gray-500 dark:text-slate-300 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all active:scale-95"
      >
        <svg v-if="isDark" class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      </button>

      <button
        @click="triggerRefresh"
        :disabled="isLoading"
        aria-label="Refresh halaman"
        class="p-1.5 text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all active:scale-95"
      >
        <svg :class="['w-5 h-5 transition-transform', isLoading ? 'animate-spin' : '']" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
const auth = useAuthStore()
const route = useRoute()
const { triggerRefresh, isLoading } = useAppRefresh()
const { isDark, toggleTheme } = useTheme()

const titles: Record<string, string> = {
  'index': 'Dashboard',
  'categories': 'Kategori',
  'products': 'Produk',
  'employees': 'Karyawan',
  'sales': 'Transaksi',
  'sale-process': 'Proses Transaksi',
  'reports': 'Laporan',
  'raw-materials': 'Bahan Baku',
  'raw-material-stocks': 'Input Stok',
  'branches': 'Cabang',
  'expenditure-categories': 'Kategori Biaya',
  'expenditures': 'Pengeluaran',
  'switch-money': 'Tukar Uang',
  'profile': 'Profil'
}

const title = computed(() => titles[route.name as string] || 'POS App')

const branchLabel = computed(() => {
  if (auth.selectedBranch) return auth.selectedBranch.name
  if (auth.isKasir) return null
  return null
})
</script>

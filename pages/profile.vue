<template>
  <div class="space-y-5">
    <!-- Profile Hero Card -->
    <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-primary-700 to-teal-900 text-white p-6 shadow-lg shadow-primary-900/10">
      <div class="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/10" />
      <div class="pointer-events-none absolute -left-8 -bottom-12 w-36 h-36 rounded-full bg-white/5" />

      <div class="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4 min-w-0">
          <div class="w-16 h-16 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center ring-2 ring-white/30 shrink-0 text-2xl sm:text-3xl font-bold">
            {{ userInitial }}
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="text-lg sm:text-xl font-bold truncate">{{ auth.user?.name || '-' }}</h2>
              <span class="px-2.5 py-0.5 bg-white/15 border border-white/20 rounded-full text-[11px] font-semibold">
                {{ auth.user?.role?.name || '-' }}
              </span>
            </div>
            <p class="text-xs sm:text-sm text-primary-100 mt-0.5">@{{ auth.user?.username || '-' }}</p>
            <div class="flex items-center gap-1.5 mt-2">
              <span class="w-2 h-2 rounded-full bg-emerald-300" />
              <span class="text-[11px] text-primary-50 font-medium">Akun Aktif</span>
            </div>
          </div>
        </div>

        <button
          @click="showLogoutModal = true"
          class="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-rose-500 text-white border border-white/20 hover:border-rose-500 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold active:scale-95 transition-all shrink-0"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Keluar
        </button>
      </div>
    </div>

    <!-- Account & Branch Info Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Detail Akun -->
      <div class="lg:col-span-5 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div class="px-4 py-3 border-b border-gray-100">
          <h3 class="text-sm font-semibold text-gray-900">Informasi Akun</h3>
        </div>
        <div class="divide-y divide-gray-100">
          <div class="flex items-center gap-3.5 p-4">
            <div class="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[11px] text-gray-500">Username</p>
              <p class="text-sm font-semibold text-gray-900 truncate">{{ auth.user?.username || '-' }}</p>
            </div>
          </div>

          <div class="flex items-center gap-3.5 p-4">
            <div class="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[11px] text-gray-500">Role Akses</p>
              <p class="text-sm font-semibold text-gray-900">{{ auth.user?.role?.name || '-' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Akses Cabang -->
      <div class="lg:col-span-7 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between">
        <div>
          <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-semibold text-gray-900">Cabang Terhubung</h3>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 tabular-nums">
                {{ auth.isKasir ? (auth.selectedBranch ? 1 : 0) : (auth.user?.branches?.length || 0) }}
              </span>
            </div>
            <NuxtLink
              v-if="auth.isKasir && (auth.user?.branches?.length || 0) > 1"
              to="/select-branch"
              class="text-xs font-semibold text-primary-600 hover:text-primary-700"
            >
              Ganti Cabang →
            </NuxtLink>
          </div>

          <div class="p-4">
            <div v-if="auth.isKasir && auth.selectedBranch" class="rounded-xl bg-primary-50/70 border border-primary-100 p-3.5 flex items-center gap-3">
              <div class="w-10 h-10 bg-primary-100 text-primary-700 rounded-xl flex items-center justify-center shrink-0">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div class="min-w-0">
                <p class="text-sm font-bold text-primary-900 truncate">{{ auth.selectedBranch.name }}</p>
                <p v-if="auth.selectedBranch.address" class="text-xs text-primary-700/80 truncate">{{ auth.selectedBranch.address }}</p>
              </div>
            </div>

            <div v-else-if="!auth.isKasir && auth.user?.branches?.length" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                v-for="b in auth.user.branches"
                :key="b.id"
                class="rounded-xl border border-gray-200 bg-gray-50/60 p-3 flex items-center gap-2.5"
              >
                <span class="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </span>
                <div class="min-w-0">
                  <p class="text-xs sm:text-sm font-semibold text-gray-900 truncate">{{ b.name }}</p>
                  <p v-if="b.address" class="text-[11px] text-gray-500 truncate">{{ b.address }}</p>
                </div>
              </div>
            </div>

            <p v-else class="text-sm text-gray-400">Belum ada cabang terhubung</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tampilan / Tema -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h3 class="text-sm font-semibold text-gray-900">Tampilan Aplikasi</h3>
          <p class="text-[11px] text-gray-500">Pilih mode tampilan yang paling nyaman</p>
        </div>
        <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700">
          {{ isDark ? 'Dark Mode' : 'Light Mode' }}
        </span>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          @click="setTheme('light')"
          class="flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all"
          :class="!isDark ? 'border-primary-600 bg-primary-50/60' : 'border-gray-200 hover:border-gray-300'"
        >
          <span class="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </span>
          <div>
            <p class="text-xs sm:text-sm font-bold text-gray-900">Light Mode</p>
            <p class="text-[11px] text-gray-500">Tampilan terang</p>
          </div>
        </button>

        <button
          type="button"
          @click="setTheme('dark')"
          class="flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all"
          :class="isDark ? 'border-primary-600 bg-primary-50/60' : 'border-gray-200 hover:border-gray-300'"
        >
          <span class="w-8 h-8 rounded-lg bg-slate-800 text-amber-300 flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </span>
          <div>
            <p class="text-xs sm:text-sm font-bold text-gray-900">Dark Mode</p>
            <p class="text-[11px] text-gray-500">Nyaman di mata</p>
          </div>
        </button>
      </div>
    </div>

    <!-- Quick Shortcuts -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Navigasi Cepat</h3>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <NuxtLink to="/" class="rounded-xl border border-gray-200 p-3 hover:border-primary-300 hover:bg-primary-50/30 transition-all text-xs font-semibold text-gray-800 flex items-center justify-between">
          <span>Dashboard</span>
          <span class="text-gray-400">→</span>
        </NuxtLink>
        <NuxtLink to="/sales" class="rounded-xl border border-gray-200 p-3 hover:border-primary-300 hover:bg-primary-50/30 transition-all text-xs font-semibold text-gray-800 flex items-center justify-between">
          <span>Transaksi</span>
          <span class="text-gray-400">→</span>
        </NuxtLink>
        <NuxtLink to="/raw-material-stocks" class="rounded-xl border border-gray-200 p-3 hover:border-primary-300 hover:bg-primary-50/30 transition-all text-xs font-semibold text-gray-800 flex items-center justify-between">
          <span>Input Stok</span>
          <span class="text-gray-400">→</span>
        </NuxtLink>
        <NuxtLink v-if="!auth.isKasir" to="/reports" class="rounded-xl border border-gray-200 p-3 hover:border-primary-300 hover:bg-primary-50/30 transition-all text-xs font-semibold text-gray-800 flex items-center justify-between">
          <span>Laporan</span>
          <span class="text-gray-400">→</span>
        </NuxtLink>
        <NuxtLink v-else to="/products" class="rounded-xl border border-gray-200 p-3 hover:border-primary-300 hover:bg-primary-50/30 transition-all text-xs font-semibold text-gray-800 flex items-center justify-between">
          <span>Produk</span>
          <span class="text-gray-400">→</span>
        </NuxtLink>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showLogoutModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="showLogoutModal = false" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div class="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-1">Keluar dari akun?</h3>
            <p class="text-sm text-gray-500 mb-6">Kamu akan dikembalikan ke halaman login.</p>
            <div class="flex gap-3">
              <button
                @click="showLogoutModal = false"
                class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                @click="handleLogout"
                class="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore()
const { isDark, setTheme } = useTheme()
const showLogoutModal = ref(false)

const userInitial = computed(() => (auth.user?.name || 'U').trim().charAt(0).toUpperCase())

function handleLogout() {
  showLogoutModal.value = false
  auth.logout()
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>

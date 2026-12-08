<template>
  <div class="min-h-screen flex items-center justify-center p-4 sm:p-6">
    <div class="w-full max-w-md md:max-w-4xl">
      <div class="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-gray-200/70 dark:shadow-none border border-gray-100 dark:border-slate-800 overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-colors">
        <!-- Desktop Brand Panel -->
        <div class="hidden md:flex md:col-span-5 relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-teal-900 text-white p-8 flex-col justify-between">
          <div class="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10" />
          <div class="pointer-events-none absolute -left-10 -bottom-14 w-44 h-44 rounded-full bg-white/5" />

          <div class="relative">
            <div class="w-16 h-16 bg-white/15 backdrop-blur-sm rounded-2xl p-2 flex items-center justify-center ring-1 ring-white/25 mb-5">
              <img src="/logo/logo-muara-pos.png" alt="Muara POS" class="w-full h-full object-contain rounded-xl" />
            </div>
            <h1 class="text-2xl font-bold tracking-tight">Muara POS</h1>
            <p class="text-sm text-primary-100 mt-1.5 leading-relaxed">
              Kelola kasir, stok bahan baku, pengeluaran, dan laporan cabang dalam satu sistem.
            </p>
          </div>

          <div class="relative space-y-2.5 text-xs text-primary-50 pt-6">
            <div class="flex items-center gap-2.5">
              <span class="w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span>Transaksi kasir cepat & real-time</span>
            </div>
            <div class="flex items-center gap-2.5">
              <span class="w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span>Pantau stok harian & bahan menipis</span>
            </div>
            <div class="flex items-center gap-2.5">
              <span class="w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span>Laporan keuangan & export Excel lengkap</span>
            </div>
          </div>
        </div>

        <!-- Form Panel -->
        <div class="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center relative">
          <!-- Theme Toggle -->
          <button
            type="button"
            @click="toggleTheme"
            :aria-label="isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'"
            :title="isDark ? 'Mode Terang' : 'Mode Gelap'"
            class="absolute top-5 right-5 p-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          >
            <svg v-if="isDark" class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>

          <!-- Mobile Brand Header -->
          <div class="text-center mb-6 md:hidden">
            <div class="w-16 h-16 mx-auto mb-3 bg-primary-50 rounded-2xl p-1.5 flex items-center justify-center ring-1 ring-primary-100">
              <img src="/logo/logo-muara-pos.png" alt="Muara POS" class="w-full h-full object-contain rounded-xl" />
            </div>
            <h1 class="text-xl font-bold text-gray-900">Muara POS</h1>
            <p class="text-xs text-gray-500 mt-0.5">Point of Sale System</p>
          </div>

          <!-- Desktop Form Heading -->
          <div class="mb-6">
            <h2 class="text-xl sm:text-2xl font-bold text-gray-900">Selamat Datang</h2>
            <p class="text-xs sm:text-sm text-gray-500 mt-1">Masuk dengan akun Muara POS Anda untuk melanjutkan</p>
          </div>

          <form @submit.prevent="handleLogin" class="space-y-4">
            <div
              v-if="error"
              class="flex items-start gap-2.5 bg-rose-50 text-rose-700 text-xs sm:text-sm p-3.5 rounded-xl border border-rose-200"
            >
              <svg class="w-4 h-4 text-rose-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{{ error }}</span>
            </div>

            <div>
              <label for="username" class="block text-xs font-semibold text-gray-700 mb-1.5">Username</label>
              <div class="relative">
                <svg class="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <input
                  id="username"
                  v-model="username"
                  type="text"
                  required
                  autocomplete="username"
                  placeholder="Masukkan username"
                  class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 dark:bg-slate-800/70 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label for="password" class="block text-xs font-semibold text-gray-700 mb-1.5">Password</label>
              <div class="relative">
                <svg class="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  autocomplete="current-password"
                  placeholder="Masukkan password"
                  class="w-full pl-10 pr-11 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 dark:bg-slate-800/70 focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <svg v-if="showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 shadow-sm shadow-primary-600/20 active:scale-[0.99] transition-all flex items-center justify-center"
            >
              <LoadingSpinner v-if="loading" />
              <span v-else>Masuk</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const auth = useAuthStore()
const { isDark, toggleTheme } = useTheme()

onMounted(() => {
  auth.hydrate()
  if (auth.isAuthenticated) {
    navigateTo('/')
  }
})

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  loading.value = true
  error.value = ''
  try {
    const data = await auth.login(username.value, password.value)
    const user = data.user
    if (user.role_id === 3) {
      navigateTo('/select-branch')
    } else {
      navigateTo('/')
    }
  } catch (e: any) {
    if (e?.data?.errors?.username?.[0]) {
      error.value = e.data.errors.username[0]
    } else {
      error.value = e?.data?.message || e?.message || 'Login gagal. Periksa username dan password.'
    }
  } finally {
    loading.value = false
  }
}
</script>

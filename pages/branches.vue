<template>
  <div @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd" class="space-y-4">
    <div v-if="pulling || pullDistance > 0" class="flex justify-center py-2 transition-all" :style="{ height: pulling ? '40px' : pullDistance + 'px' }">
      <LoadingSpinner v-if="pulling" />
      <p v-else-if="pullDistance >= threshold" class="text-xs text-gray-400 self-center">Lepas untuk refresh</p>
      <p v-else class="text-xs text-gray-300 self-center">Tarik ke bawah</p>
    </div>

    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-lg font-bold text-gray-900">Cabang</h2>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 tabular-nums">
            {{ activeCount }} aktif
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">Kelola lokasi outlet dan status operasional</p>
      </div>
      <button
        @click="openCreate"
        class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <span>Tambah Cabang</span>
      </button>
    </div>

    <!-- Filter & Search Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
      <div class="relative">
        <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          v-model="search"
          type="text"
          placeholder="Cari nama atau alamat cabang..."
          class="w-full pl-10 pr-9 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
        />
        <button
          v-if="search"
          @click="search = ''"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
        >
          ✕
        </button>
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          type="button"
          @click="statusFilter = tab.key"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors"
          :class="statusFilter === tab.key ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          <span>{{ tab.label }}</span>
          <span
            class="px-1.5 rounded-full text-[10px] font-bold tabular-nums"
            :class="statusFilter === tab.key ? 'bg-white/20 text-white' : 'bg-white text-gray-700'"
          >
            {{ tab.count }}
          </span>
        </button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <div v-if="filtered.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState :message="branches.length === 0 ? 'Belum ada cabang' : 'Cabang tidak ditemukan'" />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="branch in filtered"
          :key="branch.id"
          class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-primary-300 hover:shadow-md transition-all flex flex-col justify-between gap-3"
        >
          <div>
            <div class="flex items-start justify-between gap-2 mb-2.5">
              <div class="flex items-center gap-2.5 min-w-0">
                <span
                  class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  :class="branch.is_active ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-400'"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </span>
                <p class="font-bold text-gray-900 text-sm sm:text-base truncate">{{ branch.name }}</p>
              </div>
              <span
                class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0"
                :class="branch.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-gray-100 text-gray-500'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="branch.is_active ? 'bg-emerald-500' : 'bg-gray-400'" />
                {{ branch.is_active ? 'Aktif' : 'Nonaktif' }}
              </span>
            </div>

            <div class="space-y-1 text-xs text-gray-500">
              <p class="flex items-start gap-1.5">
                <svg class="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span class="line-clamp-2">{{ branch.address || 'Alamat belum diisi' }}</span>
              </p>
              <p v-if="branch.phone" class="flex items-center gap-1.5 tabular-nums">
                <svg class="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>{{ branch.phone }}</span>
              </p>
            </div>
          </div>

          <div class="pt-2.5 border-t border-gray-100 flex items-center justify-end gap-2">
            <button
              type="button"
              @click="openEdit(branch)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit
            </button>
            <button
              type="button"
              @click="confirmToggle(branch)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
              :class="branch.is_active ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'"
            >
              {{ branch.is_active ? 'Nonaktifkan' : 'Aktifkan' }}
            </button>
          </div>
        </div>
      </div>
    </template>

    <FormModal :show="modalShow" :title="editing ? 'Edit Cabang' : 'Tambah Cabang'" @close="closeModal">
      <form @submit.prevent="save" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1">Nama Cabang</label>
          <input v-model="form.name" type="text" required placeholder="Nama cabang" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1">Alamat</label>
          <input v-model="form.address" type="text" placeholder="Alamat cabang" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1">No. Telepon</label>
          <input v-model="form.phone" type="text" placeholder="081234567890" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
        </div>
        <div class="flex gap-3 pt-2">
          <button type="button" @click="closeModal" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
          <button type="submit" :disabled="saving" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 active:scale-95 transition-all">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </FormModal>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="toggleBranch" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="toggleBranch = null" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div class="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" :class="toggleBranch.is_active ? 'bg-red-100' : 'bg-green-100'">
              <svg v-if="toggleBranch.is_active" class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <svg v-else class="w-7 h-7 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-1">
              {{ toggleBranch.is_active ? 'Nonaktifkan Cabang?' : 'Aktifkan Cabang?' }}
            </h3>
            <p class="text-sm text-gray-500 mb-6">
              {{ toggleBranch.is_active
                ? `Cabang "${toggleBranch.name}" akan dinonaktifkan dan tidak akan muncul di filter cabang.`
                : `Cabang "${toggleBranch.name}" akan diaktifkan kembali.`
              }}
            </p>
            <div class="flex gap-3">
              <button @click="toggleBranch = null" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button
                @click="handleToggle"
                :disabled="toggling"
                class="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-50"
                :class="toggleBranch.is_active ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'"
              >
                {{ toggling ? 'Menyimpan...' : (toggleBranch.is_active ? 'Nonaktifkan' : 'Aktifkan') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { Branch } from '~/types'

const branchStore = useBranchStore()
const auth = useAuthStore()
const { branches, loading } = storeToRefs(branchStore)

const search = ref('')
const statusFilter = ref<'' | 'active' | 'inactive'>('')
const modalShow = ref(false)
const editing = ref<Branch | null>(null)
const saving = ref(false)
const form = ref({ name: '', address: '', phone: '' })
const toggleBranch = ref<Branch | null>(null)
const toggling = ref(false)

const activeCount = computed(() => branches.value.filter(b => b.is_active).length)
const inactiveCount = computed(() => branches.value.filter(b => !b.is_active).length)

const statusTabs = computed(() => [
  { key: '' as const, label: 'Semua', count: branches.value.length },
  { key: 'active' as const, label: 'Aktif', count: activeCount.value },
  { key: 'inactive' as const, label: 'Nonaktif', count: inactiveCount.value },
])

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return branches.value.filter((b) => {
    if (statusFilter.value === 'active' && !b.is_active) return false
    if (statusFilter.value === 'inactive' && b.is_active) return false
    if (!q) return true
    return b.name.toLowerCase().includes(q) || (b.address || '').toLowerCase().includes(q)
  })
})

function loadData() {
  branchStore.fetchAll(true)
}

onMounted(() => {
  if (!auth.isSuperAdmin) {
    navigateTo('/')
    return
  }
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadData)
  loadData()
})

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadData)

function openCreate() {
  editing.value = null
  form.value = { name: '', address: '', phone: '' }
  modalShow.value = true
}

function openEdit(branch: Branch) {
  editing.value = branch
  form.value = { name: branch.name, address: branch.address || '', phone: branch.phone || '' }
  modalShow.value = true
}

function closeModal() {
  modalShow.value = false
  editing.value = null
}

async function save() {
  saving.value = true
  try {
    const payload = { ...form.value }
    if (editing.value) {
      await branchStore.update(editing.value.id, payload)
    } else {
      await branchStore.create(payload)
    }
    closeModal()
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan data')
  } finally {
    saving.value = false
  }
}

function confirmToggle(branch: Branch) {
  toggleBranch.value = branch
}

async function handleToggle() {
  if (!toggleBranch.value) return
  toggling.value = true
  try {
    await branchStore.toggleStatus(toggleBranch.value.id)
    toggleBranch.value = null
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal mengubah status')
  } finally {
    toggling.value = false
  }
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

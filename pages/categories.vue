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
          <h2 class="text-lg font-bold text-gray-900">Kategori Produk</h2>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 tabular-nums">
            {{ filtered.length }} kategori
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">Kelompokkan produk agar mudah dipilih saat transaksi</p>
      </div>
      <button
        v-if="!auth.isKasir"
        @click="openCreate"
        class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <span>Tambah Kategori</span>
      </button>
    </div>

    <!-- Filter Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <select
            v-if="!auth.isKasir"
            v-model="selectedBranch"
            @change="loadData"
            class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="">Semua Cabang</option>
            <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
          <div v-else-if="auth.selectedBranch" class="flex items-center gap-2 px-3.5 py-2.5 bg-primary-50 border border-primary-200 rounded-xl">
            <svg class="w-4 h-4 text-primary-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span class="text-sm font-semibold text-primary-700 truncate">{{ auth.selectedBranch.name }}</span>
          </div>
        </div>

        <div class="relative">
          <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama kategori..."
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
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <div v-if="filtered.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState :message="categories.length === 0 ? 'Belum ada kategori produk' : 'Kategori tidak ditemukan'" />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="cat in filtered"
          :key="cat.id"
          @click="auth.isKasir ? null : openEdit(cat)"
          class="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between gap-3 transition-all"
          :class="auth.isKasir ? '' : 'hover:border-primary-300 hover:shadow-md cursor-pointer'"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-gray-900 text-sm sm:text-base truncate">{{ cat.name }}</p>
              <span class="inline-block mt-0.5 text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {{ cat.branch?.name || '-' }}
              </span>
            </div>
          </div>

          <div v-if="!auth.isKasir" class="flex items-center gap-1 shrink-0">
            <button
              type="button"
              @click.stop="openEdit(cat)"
              class="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit
            </button>
            <button
              type="button"
              @click.stop="confirmDelete(cat)"
              class="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              aria-label="Hapus kategori"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </template>

    <FormModal :show="modalShow" :title="editing ? 'Edit Kategori' : 'Tambah Kategori'" @close="closeModal">
      <form @submit.prevent="save" class="space-y-4">
        <div v-if="!editing && !auth.isKasir">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
          <select
            v-model="form.branch_id"
            required
            class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="" disabled>Pilih cabang</option>
            <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>
        <div v-if="editing || auth.isKasir">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
          <p class="text-sm font-medium text-gray-700 px-3.5 py-2.5 bg-gray-50 border border-gray-100 rounded-xl">
            {{ auth.isKasir ? auth.selectedBranch?.name : auth.user?.branches?.find(b => b.id == Number(form.branch_id))?.name }}
          </p>
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1">Nama Kategori</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="Contoh: Makanan, Minuman"
            class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
        <div class="flex gap-3 pt-2">
          <button type="button" @click="closeModal" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
          <button type="submit" :disabled="saving" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 active:scale-95 transition-all">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </FormModal>

    <FormModal :show="deleteShow" title="Hapus Kategori" @close="deleteShow = false">
      <div class="space-y-4">
        <p class="text-sm text-gray-600">Yakin ingin menghapus kategori <strong>{{ deleting?.name }}</strong>?</p>
        <div class="flex gap-3">
          <button @click="deleteShow = false" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
          <button @click="remove" :disabled="deletingLoading" class="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 disabled:opacity-50 active:scale-95 transition-all">
            {{ deletingLoading ? 'Menghapus...' : 'Hapus' }}
          </button>
        </div>
      </div>
    </FormModal>
  </div>
</template>

<script setup lang="ts">
import type { Category } from '~/types'

const categoryStore = useCategoryStore()
const auth = useAuthStore()
const { categories, loading } = storeToRefs(categoryStore)

const search = ref('')
const selectedBranch = ref('')
const modalShow = ref(false)
const deleteShow = ref(false)
const editing = ref<Category | null>(null)
const deleting = ref<Category | null>(null)
const saving = ref(false)
const deletingLoading = ref(false)
const form = ref({ name: '', branch_id: '' })

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return categories.value
  return categories.value.filter(c => c.name.toLowerCase().includes(q))
})

function loadData() {
  const branchId = auth.isKasir ? auth.selectedBranch?.id : (selectedBranch.value ? Number(selectedBranch.value) : undefined)
  categoryStore.fetchAll(branchId)
}

onMounted(() => {
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadData)
  loadData()
})

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadData)

function openCreate() {
  editing.value = null
  const defaultBranch = auth.isKasir
    ? String(auth.selectedBranch?.id || '')
    : (selectedBranch.value || String(auth.user?.branches?.[0]?.id || ''))
  form.value = { name: '', branch_id: defaultBranch }
  modalShow.value = true
}

function openEdit(cat: Category) {
  editing.value = cat
  form.value = { name: cat.name, branch_id: String(cat.branch_id) }
  modalShow.value = true
}

function closeModal() {
  modalShow.value = false
  editing.value = null
}

async function save() {
  saving.value = true
  try {
    const data = { ...form.value, branch_id: Number(form.value.branch_id) }
    if (editing.value) {
      await categoryStore.update(editing.value.id, data)
    } else {
      await categoryStore.create(data)
    }
    closeModal()
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan kategori')
  } finally {
    saving.value = false
  }
}

function confirmDelete(cat: Category) {
  deleting.value = cat
  deleteShow.value = true
}

async function remove() {
  if (!deleting.value) return
  deletingLoading.value = true
  try {
    await categoryStore.remove(deleting.value.id)
    deleteShow.value = false
    deleting.value = null
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menghapus kategori (pastikan tidak ada produk di kategori ini)')
  } finally {
    deletingLoading.value = false
  }
}
</script>

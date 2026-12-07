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
          <h2 class="text-lg font-bold text-gray-900">Produk</h2>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 tabular-nums">
            {{ filtered.length }} produk
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">Kelola daftar menu dan harga jual per cabang</p>
      </div>
      <button
        @click="openCreate"
        class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <span>Tambah Produk</span>
      </button>
    </div>

    <!-- Filter & Search Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div class="lg:col-span-4">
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

        <div class="lg:col-span-5 relative">
          <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="search"
            type="text"
            placeholder="Cari nama produk..."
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

        <div class="sm:col-span-2 lg:col-span-3">
          <select
            v-model="sortBy"
            class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="default">Urutan Default</option>
            <option value="name_asc">Nama A → Z</option>
            <option value="price_asc">Harga Termurah</option>
            <option value="price_desc">Harga Termahal</option>
          </select>
        </div>
      </div>

      <!-- Category Chips -->
      <div v-if="categories.length > 0" class="flex items-center gap-1.5 overflow-x-auto pb-0.5 pt-0.5">
        <button
          type="button"
          @click="filterCategory = ''"
          class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
          :class="filterCategory === '' ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          Semua ({{ products.length }})
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          @click="filterCategory = String(cat.id)"
          class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
          :class="filterCategory === String(cat.id) ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          {{ cat.name }}
        </button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <div v-if="filtered.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState :message="products.length === 0 ? 'Belum ada produk untuk cabang ini' : 'Produk tidak ditemukan'" />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="prod in filtered"
          :key="prod.id"
          @click="openEdit(prod)"
          class="bg-white rounded-2xl border border-gray-200 p-4 hover:border-primary-300 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between gap-3"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap mb-1.5">
                <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary-50 text-primary-700">
                  {{ prod.category?.name || 'Tanpa kategori' }}
                </span>
                <span v-if="prod.branch" class="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {{ prod.branch.name }}
                </span>
              </div>
              <p class="font-semibold text-gray-900 text-sm sm:text-base leading-snug">{{ prod.name }}</p>
            </div>
            <p class="text-sm sm:text-base font-bold text-primary-700 shrink-0 tabular-nums">{{ formatRupiah(prod.price) }}</p>
          </div>

          <div class="pt-2.5 border-t border-gray-100 flex items-center justify-end gap-2">
            <button
              type="button"
              @click.stop="openEdit(prod)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit
            </button>
            <button
              type="button"
              @click.stop="confirmDelete(prod)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </template>

    <FormModal :show="modalShow" :title="editing ? 'Edit Produk' : 'Tambah Produk'" @close="closeModal">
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
          <label class="block text-xs font-medium text-gray-700 mb-1">Nama Produk</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="Contoh: Kebab Original"
            class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1">Kategori</label>
          <select
            v-model="form.category_id"
            required
            class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="" disabled>Pilih kategori</option>
            <option v-for="cat in modalCategories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>
        <div>
          <div class="flex items-center justify-between mb-1">
            <label class="block text-xs font-medium text-gray-700">Harga Jual</label>
            <span class="text-xs font-semibold text-primary-700 tabular-nums">{{ formatRupiah(Number(form.price) || 0) }}</span>
          </div>
          <input
            v-model="form.price"
            type="number"
            required
            min="0"
            placeholder="0"
            class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none tabular-nums"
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

    <FormModal :show="deleteShow" title="Hapus Produk" @close="deleteShow = false">
      <div class="space-y-4">
        <p class="text-sm text-gray-600">Yakin ingin menghapus produk <strong>{{ deleting?.name }}</strong>?</p>
        <div class="flex gap-3">
          <button @click="deleteShow = false" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">Batal</button>
          <button @click="remove" :disabled="deletingLoading" class="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 disabled:opacity-50 active:scale-95 transition-all">
            {{ deletingLoading ? 'Menghapus...' : 'Hapus' }}
          </button>
        </div>
      </div>
    </FormModal>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '~/types'

const productStore = useProductStore()
const categoryStore = useCategoryStore()
const auth = useAuthStore()
const { products, loading } = storeToRefs(productStore)
const { categories } = storeToRefs(categoryStore)

const search = ref('')
const selectedBranch = ref('')
const filterCategory = ref('')
const sortBy = ref<'default' | 'name_asc' | 'price_asc' | 'price_desc'>('default')
const modalShow = ref(false)
const deleteShow = ref(false)
const editing = ref<Product | null>(null)
const deleting = ref<Product | null>(null)
const saving = ref(false)
const deletingLoading = ref(false)
const form = ref({ name: '', category_id: '', price: 0, branch_id: '' })

const modalCategories = computed(() => {
  if (!form.value.branch_id) return categories.value
  return categories.value.filter(c => c.branch_id === Number(form.value.branch_id))
})

watch(() => form.value.branch_id, (newBranch) => {
  if (!newBranch || !form.value.category_id) return
  const valid = categories.value.some(c => c.id === Number(form.value.category_id) && c.branch_id === Number(newBranch))
  if (!valid) form.value.category_id = ''
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = products.value.filter(p => {
    const matchSearch = !q || p.name.toLowerCase().includes(q)
    const matchCat = !filterCategory.value || p.category_id === Number(filterCategory.value)
    return matchSearch && matchCat
  })
  if (sortBy.value === 'name_asc') {
    return [...list].sort((a, b) => a.name.localeCompare(b.name))
  }
  if (sortBy.value === 'price_asc') {
    return [...list].sort((a, b) => Number(a.price) - Number(b.price))
  }
  if (sortBy.value === 'price_desc') {
    return [...list].sort((a, b) => Number(b.price) - Number(a.price))
  }
  return list
})

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

function loadData() {
  const params: Record<string, any> = {}
  const branchId = auth.isKasir ? auth.selectedBranch?.id : (selectedBranch.value ? Number(selectedBranch.value) : undefined)
  if (branchId) params.branch_id = branchId
  productStore.fetchAll(params)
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
  form.value = { name: '', category_id: '', price: 0, branch_id: defaultBranch }
  modalShow.value = true
}

function openEdit(prod: Product) {
  editing.value = prod
  form.value = { name: prod.name, category_id: String(prod.category_id), price: Number(prod.price), branch_id: String(prod.branch_id) }
  modalShow.value = true
}

function closeModal() {
  modalShow.value = false
  editing.value = null
}

async function save() {
  saving.value = true
  try {
    const data = { ...form.value, category_id: Number(form.value.category_id), branch_id: Number(form.value.branch_id) }
    if (editing.value) {
      await productStore.update(editing.value.id, data)
    } else {
      await productStore.create(data)
    }
    closeModal()
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan produk')
  } finally {
    saving.value = false
  }
}

function confirmDelete(prod: Product) {
  deleting.value = prod
  deleteShow.value = true
}

async function remove() {
  if (!deleting.value) return
  deletingLoading.value = true
  try {
    await productStore.remove(deleting.value.id)
    deleteShow.value = false
    deleting.value = null
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menghapus produk')
  } finally {
    deletingLoading.value = false
  }
}
</script>

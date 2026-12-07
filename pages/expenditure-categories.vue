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
          <h2 class="text-lg font-bold text-gray-900">Kategori Pengeluaran</h2>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 tabular-nums">
            {{ filteredCategories.length }} kategori
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">Kelompokkan jenis biaya operasional dan bonus karyawan</p>
      </div>

      <div class="flex items-center gap-2">
        <NuxtLink
          to="/expenditures"
          class="inline-flex items-center gap-1.5 bg-white border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-gray-50 active:scale-95 transition-all"
        >
          <span>Pengeluaran</span>
          <span>→</span>
        </NuxtLink>
        <button
          @click="openForm()"
          class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Tambah Kategori</span>
        </button>
      </div>
    </div>

    <!-- Filter Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <select
            v-model="selectedBranch"
            @change="loadCategories"
            class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="">Pilih Cabang</option>
            <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>

        <div class="relative">
          <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="search"
            type="text"
            placeholder="Cari kategori biaya..."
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
      <div v-if="filteredCategories.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState :message="store.categories.length === 0 ? 'Belum ada kategori pengeluaran' : 'Kategori tidak ditemukan'" />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="c in filteredCategories"
          :key="c.id"
          @click="openForm(c)"
          class="bg-white rounded-2xl border border-gray-200 p-4 hover:border-primary-300 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between gap-3"
        >
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <p class="text-sm sm:text-base font-semibold text-gray-900 truncate">{{ c.name }}</p>
                <span v-if="c.key === 'employee_bonuses'" class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                  Bonus Karyawan
                </span>
              </div>
              <p v-if="c.description" class="text-xs text-gray-500 mt-0.5 line-clamp-2">{{ c.description }}</p>
              <span v-if="c.branch" class="inline-block mt-1.5 text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {{ c.branch.name }}
              </span>
            </div>
          </div>

          <div class="pt-2.5 border-t border-gray-100 flex items-center justify-end gap-2">
            <button
              type="button"
              @click.stop="openForm(c)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit
            </button>
            <button
              type="button"
              @click.stop="confirmDelete(c)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </template>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="showForm = false" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">{{ editing ? 'Edit' : 'Tambah' }} Kategori Biaya</h3>
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Nama Kategori</label>
                <input v-model="formName" type="text" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Contoh: Listrik & Air" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Deskripsi <span class="text-gray-400 font-normal">(opsional)</span></label>
                <input v-model="formDesc" type="text" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Keterangan singkat" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Key Khusus <span class="text-gray-400 font-normal">(opsional)</span></label>
                <select v-model="formKey" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
                  <option value="">Tanpa Key</option>
                  <option value="employee_bonuses">Bonus Karyawan</option>
                </select>
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button @click="showForm = false" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleSave" :disabled="!formName || saving" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors">
                {{ saving ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="deletingCategory" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="deletingCategory = null" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div class="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-1">Hapus Kategori?</h3>
            <p class="text-sm text-gray-500 mb-6">Kategori <strong>{{ deletingCategory.name }}</strong> akan dihapus.</p>
            <div class="flex gap-3">
              <button @click="deletingCategory = null" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleDelete" :disabled="deleting" class="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 disabled:opacity-50 transition-colors">
                {{ deleting ? 'Menghapus...' : 'Hapus' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { ExpenditureCategory } from '~/types'

const store = useExpenditureStore()
const auth = useAuthStore()
const { loading } = storeToRefs(store)

const selectedBranch = ref('')
const search = ref('')
const showForm = ref(false)
const editing = ref<ExpenditureCategory | null>(null)
const formName = ref('')
const formDesc = ref('')
const formKey = ref('')
const saving = ref(false)
const deletingCategory = ref<ExpenditureCategory | null>(null)
const deleting = ref(false)

const filteredCategories = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return store.categories
  return store.categories.filter(c =>
    c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q)
  )
})

function openForm(c?: ExpenditureCategory) {
  if (c) {
    editing.value = c
    formName.value = c.name
    formDesc.value = c.description || ''
    formKey.value = c.key || ''
  } else {
    editing.value = null
    formName.value = ''
    formDesc.value = ''
    formKey.value = ''
  }
  showForm.value = true
}

async function handleSave() {
  if (!formName.value || !selectedBranch.value) return
  saving.value = true
  try {
    const payload: any = { name: formName.value, description: formDesc.value || undefined }
    if (formKey.value) payload.key = formKey.value
    if (editing.value) {
      await store.updateCategory(editing.value.id, payload)
    } else {
      await store.createCategory({ branch_id: Number(selectedBranch.value), ...payload })
    }
    showForm.value = false
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan')
  } finally {
    saving.value = false
  }
}

function confirmDelete(c: ExpenditureCategory) {
  deletingCategory.value = c
}

async function handleDelete() {
  if (!deletingCategory.value) return
  deleting.value = true
  try {
    await store.deleteCategory(deletingCategory.value.id)
    deletingCategory.value = null
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menghapus')
  } finally {
    deleting.value = false
  }
}

function loadCategories() {
  if (!selectedBranch.value) return
  store.fetchCategories({ branch_id: selectedBranch.value })
}

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadCategories)

onMounted(() => {
  if (auth.isKasir) {
    navigateTo('/')
    return
  }
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadCategories)
  if (auth.user?.branches?.[0]) {
    selectedBranch.value = String(auth.user.branches[0].id)
    loadCategories()
  }
})
</script>

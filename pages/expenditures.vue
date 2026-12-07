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
        <h2 class="text-lg font-bold text-gray-900">Biaya & Pengeluaran</h2>
        <p class="text-xs text-gray-500 mt-0.5">{{ months[filterMonth - 1] }} {{ filterYear }} · {{ store.expenditures.length }} catatan biaya</p>
      </div>
      <div class="flex items-center gap-2">
        <NuxtLink
          to="/expenditure-categories"
          class="inline-flex items-center gap-1 bg-white border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-gray-50 active:scale-95 transition-all"
        >
          Kategori
        </NuxtLink>
        <button
          @click="openForm()"
          class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Tambah Biaya</span>
        </button>
      </div>
    </div>

    <!-- Filter Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div class="lg:col-span-4">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
          <select
            v-model="selectedBranch"
            @change="loadExpenditures"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="">Pilih Cabang</option>
            <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>

        <div class="lg:col-span-2">
          <label class="block text-xs font-medium text-gray-700 mb-1">Bulan</label>
          <select v-model="filterMonth" @change="loadExpenditures" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option v-for="(m, i) in months" :key="i" :value="i + 1">{{ m }}</option>
          </select>
        </div>

        <div class="lg:col-span-2">
          <label class="block text-xs font-medium text-gray-700 mb-1">Tahun</label>
          <select v-model="filterYear" @change="loadExpenditures" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>

        <div class="sm:col-span-2 lg:col-span-4">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cari Catatan Biaya</label>
          <div class="relative">
            <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Deskripsi atau kategori..."
              class="w-full pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      <!-- Type & Category Filter Chips -->
      <div class="flex flex-wrap items-center gap-1.5 pt-1">
        <button
          v-for="tab in typeTabs"
          :key="tab.key"
          type="button"
          @click="filterType = tab.key"
          class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          :class="filterType === tab.key ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          {{ tab.label }} ({{ tab.count }})
        </button>

        <select
          v-if="store.categories.length > 0"
          v-model="filterCategoryId"
          class="ml-auto px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 outline-none bg-white"
        >
          <option value="">Semua Kategori</option>
          <option v-for="c in store.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <!-- Informative Summary & Category Breakdown -->
      <div v-if="store.expenditures.length > 0" class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col justify-between space-y-3">
          <div>
            <div class="rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 text-white p-4">
              <div class="flex items-center justify-between text-xs text-rose-100">
                <span>Total Pengeluaran</span>
                <span class="bg-white/15 px-2 py-0.5 rounded-full font-semibold tabular-nums">{{ store.expenditures.length }} item</span>
              </div>
              <p class="text-xl sm:text-2xl font-bold mt-1 tabular-nums">{{ formatRupiah(store.totalAmount) }}</p>
              <p class="text-[11px] text-rose-100 mt-1 tabular-nums">
                Rata-rata: <strong class="text-white">{{ formatRupiah(averageExpenditure) }}</strong> / catatan
              </p>
            </div>

            <div class="grid grid-cols-2 gap-2.5 mt-3">
              <div class="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3">
                <div class="flex items-center justify-between text-[11px] text-emerald-700">
                  <span class="font-medium">Cash</span>
                  <span class="font-bold tabular-nums">{{ cashSharePercent }}%</span>
                </div>
                <p class="text-sm font-bold text-emerald-900 mt-1 tabular-nums">{{ formatRupiah(cashTotal) }}</p>
                <p class="text-[10px] text-emerald-600 mt-0.5 tabular-nums">{{ cashCount }} item</p>
              </div>

              <div class="rounded-xl bg-blue-50/70 border border-blue-100 p-3">
                <div class="flex items-center justify-between text-[11px] text-blue-700">
                  <span class="font-medium">Cashless</span>
                  <span class="font-bold tabular-nums">{{ cashlessSharePercent }}%</span>
                </div>
                <p class="text-sm font-bold text-blue-900 mt-1 tabular-nums">{{ formatRupiah(cashlessTotal) }}</p>
                <p class="text-[10px] text-blue-600 mt-0.5 tabular-nums">{{ cashlessCount }} item</p>
              </div>
            </div>
          </div>

          <div class="h-2 w-full rounded-full bg-gray-100 overflow-hidden flex">
            <div class="bg-emerald-500 transition-all duration-500" :style="{ width: cashSharePercent + '%' }" />
            <div class="bg-blue-500 transition-all duration-500" :style="{ width: cashlessSharePercent + '%' }" />
          </div>
        </div>

        <!-- Category Breakdown Card -->
        <div class="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <div>
              <h3 class="text-sm font-semibold text-gray-900">Breakdown per Kategori</h3>
              <p class="text-[11px] text-gray-500">Klik kategori untuk memfilter daftar biaya</p>
            </div>
            <button
              v-if="filterCategoryId"
              type="button"
              @click="filterCategoryId = ''"
              class="text-xs font-medium text-primary-600 hover:text-primary-700"
            >
              Reset
            </button>
          </div>

          <div class="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            <button
              v-for="cat in categoryBreakdown"
              :key="cat.name"
              type="button"
              @click="toggleCategoryFilter(cat.categoryId)"
              class="w-full text-left rounded-xl p-2.5 border transition-all"
              :class="filterCategoryId && Number(filterCategoryId) === cat.categoryId
                ? 'border-primary-400 bg-primary-50/50'
                : 'border-gray-100 hover:bg-gray-50'"
            >
              <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="font-semibold text-gray-800 truncate">{{ cat.name }}</span>
                  <span class="text-[10px] text-gray-400 tabular-nums shrink-0">{{ cat.count }}x</span>
                </div>
                <div class="flex items-center gap-2 shrink-0 tabular-nums">
                  <span class="font-bold text-rose-600">{{ formatRupiah(cat.total) }}</span>
                  <span class="text-[11px] font-semibold text-gray-500 w-9 text-right">{{ cat.percent }}%</span>
                </div>
              </div>
              <div class="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                <div class="h-full rounded-full bg-rose-400 transition-all duration-500" :style="{ width: cat.percent + '%' }" />
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Expenditure List -->
      <div v-if="store.expenditures.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState message="Belum ada pengeluaran pada bulan ini" />
      </div>

      <EmptyState v-else-if="filteredExpenditures.length === 0" message="Tidak ada pengeluaran yang cocok dengan filter" />

      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        <div
          v-for="e in filteredExpenditures"
          :key="e.id"
          class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-primary-300 hover:shadow-md transition-all flex flex-col justify-between gap-3"
        >
          <div>
            <div class="flex items-start justify-between gap-2 mb-2">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-gray-900 leading-snug">{{ e.description }}</p>
                <p class="text-[11px] text-gray-500 mt-0.5 tabular-nums">{{ formatDate(e.date) }}</p>
              </div>
              <p class="text-sm sm:text-base font-bold text-rose-600 shrink-0 tabular-nums">{{ formatRupiah(e.amount) }}</p>
            </div>

            <div class="flex items-center gap-1.5 flex-wrap">
              <span v-if="e.expenditure_category" class="text-[11px] font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                {{ e.expenditure_category.name }}
              </span>
              <span
                class="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                :class="e.type === 'cashless' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'"
              >
                {{ e.type === 'cashless' ? 'Cashless' : 'Cash' }}
              </span>
              <span v-if="e.created_user" class="text-[11px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full">
                {{ e.created_user.name }}
              </span>
            </div>
          </div>

          <div class="pt-2.5 border-t border-gray-100 flex items-center justify-end gap-2">
            <button
              @click="openForm(e)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit
            </button>
            <button
              @click="confirmDelete(e)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </template>

    <!-- Create/Edit Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showForm" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="showForm = false" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">{{ editing ? 'Edit' : 'Tambah' }} Pengeluaran</h3>
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Kategori</label>
                <select v-model="formCategoryId" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
                  <option :value="null" disabled>Pilih kategori</option>
                  <option v-for="c in store.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Deskripsi</label>
                <input v-model="formDesc" type="text" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Deskripsi pengeluaran" />
              </div>
              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="block text-xs font-medium text-gray-700">Jumlah</label>
                  <span class="text-xs font-semibold text-rose-600 tabular-nums">{{ formatRupiah(Number(formAmount) || 0) }}</span>
                </div>
                <input v-model="formAmount" type="number" min="0" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none tabular-nums" placeholder="0" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Tanggal</label>
                <input v-model="formDate" type="date" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1.5">Sumber Dana</label>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    @click="formType = 'cash'"
                    class="py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all"
                    :class="formType === 'cash' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'"
                  >
                    Cash
                  </button>
                  <button
                    type="button"
                    @click="formType = 'cashless'"
                    class="py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all"
                    :class="formType === 'cashless' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'"
                  >
                    Cashless
                  </button>
                </div>
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button @click="showForm = false" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleSave" :disabled="!formCategoryId || !formDesc || !formAmount || !formDate || saving" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors">
                {{ saving ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Delete Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="deletingExpenditure" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="deletingExpenditure = null" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div class="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-1">Hapus Pengeluaran?</h3>
            <p class="text-sm text-gray-500 mb-6">Pengeluaran <strong>{{ deletingExpenditure.description }}</strong> akan dihapus.</p>
            <div class="flex gap-3">
              <button @click="deletingExpenditure = null" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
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
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import type { Expenditure } from '~/types'

const store = useExpenditureStore()
const auth = useAuthStore()
const { loading } = storeToRefs(store)

function getToday() {
  return format(new Date(), 'yyyy-MM-dd')
}

const selectedBranch = ref('')
const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i)
const filterMonth = ref(new Date().getMonth() + 1)
const filterYear = ref(new Date().getFullYear())
const searchQuery = ref('')
const filterType = ref<'all' | 'cash' | 'cashless'>('all')
const filterCategoryId = ref<number | string>('')

const showForm = ref(false)
const editing = ref<Expenditure | null>(null)
const formCategoryId = ref<number | null>(null)
const formDesc = ref('')
const formAmount = ref('')
const formDate = ref(getToday())
const formType = ref<string | null>('cash')
const saving = ref(false)
const deletingExpenditure = ref<Expenditure | null>(null)
const deleting = ref(false)

const cashItems = computed(() => store.expenditures.filter(e => e.type !== 'cashless'))
const cashlessItems = computed(() => store.expenditures.filter(e => e.type === 'cashless'))
const cashTotal = computed(() => cashItems.value.reduce((s, e) => s + Number(e.amount), 0))
const cashlessTotal = computed(() => cashlessItems.value.reduce((s, e) => s + Number(e.amount), 0))
const cashCount = computed(() => cashItems.value.length)
const cashlessCount = computed(() => cashlessItems.value.length)

const averageExpenditure = computed(() => {
  if (!store.expenditures.length) return 0
  return Math.round(store.totalAmount / store.expenditures.length)
})

const cashSharePercent = computed(() => {
  const total = cashTotal.value + cashlessTotal.value
  if (total <= 0) return 0
  return Math.round((cashTotal.value / total) * 100)
})

const cashlessSharePercent = computed(() => {
  const total = cashTotal.value + cashlessTotal.value
  if (total <= 0) return 0
  return 100 - cashSharePercent.value
})

const typeTabs = computed(() => [
  { key: 'all' as const, label: 'Semua', count: store.expenditures.length },
  { key: 'cash' as const, label: 'Cash', count: cashCount.value },
  { key: 'cashless' as const, label: 'Cashless', count: cashlessCount.value },
])

const categoryBreakdown = computed(() => {
  const map = new Map<number, { categoryId: number; name: string; total: number; count: number }>()
  for (const e of store.expenditures) {
    const catId = e.expenditure_category_id
    const name = e.expenditure_category?.name || 'Lainnya'
    const entry = map.get(catId) || { categoryId: catId, name, total: 0, count: 0 }
    entry.total += Number(e.amount)
    entry.count += 1
    map.set(catId, entry)
  }
  const grandTotal = store.totalAmount || 1
  return Array.from(map.values())
    .sort((a, b) => b.total - a.total)
    .map(item => ({
      ...item,
      percent: Math.round((item.total / grandTotal) * 100),
    }))
})

const filteredExpenditures = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.expenditures.filter((e) => {
    if (filterType.value === 'cash' && e.type === 'cashless') return false
    if (filterType.value === 'cashless' && e.type !== 'cashless') return false
    if (filterCategoryId.value && e.expenditure_category_id !== Number(filterCategoryId.value)) return false
    if (!q) return true
    return e.description.toLowerCase().includes(q)
      || (e.expenditure_category?.name || '').toLowerCase().includes(q)
  })
})

function toggleCategoryFilter(categoryId: number) {
  filterCategoryId.value = Number(filterCategoryId.value) === categoryId ? '' : categoryId
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

function formatDate(dateStr: string) {
  return format(new Date(dateStr), 'dd MMM yyyy', { locale: id })
}

function openForm(e?: Expenditure) {
  if (e) {
    editing.value = e
    formCategoryId.value = e.expenditure_category_id
    formDesc.value = e.description
    formAmount.value = String(e.amount)
    formDate.value = format(new Date(e.date), 'yyyy-MM-dd')
    formType.value = e.type || 'cash'
  } else {
    editing.value = null
    formCategoryId.value = null
    formDesc.value = ''
    formAmount.value = ''
    formDate.value = getToday()
    formType.value = 'cash'
  }
  showForm.value = true
}

async function handleSave() {
  if (!formCategoryId.value || !formDesc.value || !formAmount.value || !formDate.value || !selectedBranch.value) return
  saving.value = true
  try {
    const payload: any = {
      expenditure_category_id: formCategoryId.value,
      branch_id: Number(selectedBranch.value),
      description: formDesc.value,
      amount: Number(formAmount.value),
      date: formDate.value,
      type: formType.value,
    }
    if (editing.value) {
      await store.updateExpenditure(editing.value.id, payload)
    } else {
      await store.createExpenditure(payload)
    }
    showForm.value = false
    await loadExpenditures()
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan')
  } finally {
    saving.value = false
  }
}

function confirmDelete(e: Expenditure) {
  deletingExpenditure.value = e
}

async function handleDelete() {
  if (!deletingExpenditure.value) return
  deleting.value = true
  try {
    await store.deleteExpenditure(deletingExpenditure.value.id)
    deletingExpenditure.value = null
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menghapus')
  } finally {
    deleting.value = false
  }
}

async function loadExpenditures() {
  if (!selectedBranch.value) return
  await Promise.all([
    store.fetchCategories({ branch_id: selectedBranch.value }),
    store.fetchExpenditures({ branch_id: selectedBranch.value, month: filterMonth.value, year: filterYear.value }),
  ])
}

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadExpenditures)

onMounted(() => {
  if (auth.isKasir) {
    navigateTo('/')
    return
  }
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadExpenditures)
  if (auth.user?.branches?.[0]) {
    selectedBranch.value = String(auth.user.branches[0].id)
    loadExpenditures()
  }
})
</script>

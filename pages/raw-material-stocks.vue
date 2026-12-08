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
          <h2 class="text-lg font-bold text-gray-900">Input Stok Harian</h2>
          <span v-if="materials.length > 0" class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 tabular-nums">
            {{ stockItems.length }} / {{ materials.length }} bahan
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">{{ formatDate(filterDate) }}</p>
      </div>

      <span
        v-if="lowStockCount > 0"
        class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 tabular-nums"
      >
        <span class="w-2 h-2 rounded-full bg-rose-500" />
        {{ lowStockCount }} bahan di bawah min. stok
      </span>
    </div>

    <!-- Filter & Quick Helpers Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div class="lg:col-span-4">
          <template v-if="!auth.isKasir">
            <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
            <select
              v-model="selectedBranch"
              @change="loadStocks"
              class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
            >
              <option value="">Pilih Cabang</option>
              <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
            </select>
          </template>
          <div v-else-if="auth.selectedBranch" class="flex items-center gap-2 px-3.5 py-2.5 bg-primary-50 border border-primary-200 rounded-xl">
            <svg class="w-4 h-4 text-primary-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <span class="text-sm font-semibold text-primary-700 truncate">{{ auth.selectedBranch.name }}</span>
          </div>
        </div>

        <div class="lg:col-span-4">
          <div class="flex items-center justify-between mb-1">
            <label class="block text-xs font-medium text-gray-700">Tanggal</label>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                @click="setDatePreset('today')"
                class="text-[11px] font-medium px-2 py-0.5 rounded-md transition-colors"
                :class="isToday ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                Hari Ini
              </button>
              <button
                type="button"
                @click="setDatePreset('yesterday')"
                class="text-[11px] font-medium px-2 py-0.5 rounded-md transition-colors"
                :class="filterDate === getYesterday() ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                Kemarin
              </button>
            </div>
          </div>
          <input
            v-model="filterDate"
            type="date"
            @change="loadStocks"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          />
        </div>

        <div class="sm:col-span-2 lg:col-span-4">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cari Bahan Baku</label>
          <div class="relative">
            <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Ketik nama bahan..."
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

      <!-- Quick Action Bar -->
      <div v-if="isToday && materials.length > 0" class="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
        <button
          v-if="missingMaterialsCount > 0"
          type="button"
          @click="loadAllMaterials"
          class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100 active:scale-95 transition-all"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          Muat Semua Bahan (+{{ missingMaterialsCount }})
        </button>

        <button
          type="button"
          @click="copyFromYesterday"
          :disabled="copyingYesterday"
          class="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50 active:scale-95 transition-all"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
          </svg>
          {{ copyingYesterday ? 'Menyalin...' : 'Salin Sisa Kemarin → Stok' }}
        </button>

        <button
          v-if="missingMaterialsCount > 0"
          type="button"
          @click="addItem"
          class="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-xl border border-dashed border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-700 transition-colors"
        >
          + Tambah 1 Baris
        </button>
      </div>
    </div>

    <!-- Read-Only Notice for Past Dates -->
    <div v-if="!isToday" class="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-amber-800">
      <span>Mode lihat riwayat tanggal lalu. Pilih <strong>Hari Ini</strong> untuk mengubah atau input stok.</span>
      <button type="button" @click="setDatePreset('today')" class="font-semibold underline shrink-0">Ke Hari Ini</button>
    </div>

    <!-- Success / Info Banner -->
    <div v-if="feedbackMessage" class="rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center justify-between" :class="feedbackType === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-blue-50 border border-blue-200 text-blue-800'">
      <span>{{ feedbackMessage }}</span>
      <button type="button" @click="feedbackMessage = ''" class="text-xs opacity-70 hover:opacity-100">✕</button>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else-if="!effectiveBranch">
      <div class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState message="Pilih cabang terlebih dahulu untuk menginput stok" />
      </div>
    </template>

    <template v-else-if="materials.length === 0">
      <div class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState message="Belum ada bahan baku untuk cabang ini" />
      </div>
    </template>

    <template v-else>
      <div v-if="stockItems.length === 0" class="bg-white rounded-2xl border border-gray-200 py-12 px-4 text-center">
        <p class="text-sm font-medium text-gray-600 mb-1">Belum ada data stok pada tanggal ini</p>
        <p v-if="isToday" class="text-xs text-gray-400 mb-4">Klik tombol di bawah untuk langsung memuat semua bahan baku</p>
        <button
          v-if="isToday"
          type="button"
          @click="loadAllMaterials"
          class="bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-primary-700 active:scale-95 transition-all"
        >
          Muat Semua Bahan ({{ materials.length }})
        </button>
      </div>

      <EmptyState v-else-if="visibleRows.length === 0" message="Bahan baku tidak ditemukan" />

      <!-- Stock Cards Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          v-for="{ item, index } in visibleRows"
          :key="item.id || `row-${index}-${item.raw_material_id || 'new'}`"
          class="bg-white rounded-2xl border p-4 shadow-sm transition-all"
          :class="isItemLow(item) ? 'border-rose-200 bg-rose-50/20' : 'border-gray-200'"
        >
          <!-- Material Header / Selector -->
          <div class="flex items-start justify-between gap-2 mb-3">
            <div class="min-w-0 flex-1">
              <template v-if="item.raw_material_id && getMaterial(item.raw_material_id)">
                <div class="flex items-center gap-2 flex-wrap">
                  <p class="text-sm font-bold text-gray-900 truncate">{{ getMaterial(item.raw_material_id)?.name }}</p>
                  <span class="text-[11px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                    {{ getMaterial(item.raw_material_id)?.unit }}
                  </span>
                </div>
                <p class="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                  Min. stok: {{ getMaterial(item.raw_material_id)?.min_stock || 0 }} {{ getMaterial(item.raw_material_id)?.unit }}
                </p>
              </template>
              <template v-else>
                <select
                  v-model="item.raw_material_id"
                  :disabled="!isToday"
                  class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none bg-white focus:ring-2 focus:ring-primary-500"
                >
                  <option :value="null" disabled>Pilih bahan baku</option>
                  <option v-for="m in materials" :key="m.id" :value="m.id" :disabled="isMaterialUsed(m.id, index)">
                    {{ m.name }} ({{ m.unit }})
                  </option>
                </select>
              </template>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <span
                v-if="item.raw_material_id && (getMaterial(item.raw_material_id)?.min_stock || 0) > 0"
                class="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                :class="isItemLow(item) ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'"
              >
                {{ isItemLow(item) ? 'Menipis' : 'Aman' }}
              </span>
              <button
                v-if="isToday"
                type="button"
                @click="removeItem(item, index)"
                class="p-1.5 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                aria-label="Hapus baris"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          </div>

          <!-- Qty & Remaining Inputs with Quick Steppers -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-semibold text-gray-600 mb-1">Stok Awal / Masuk</label>
              <div class="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50/50 dark:bg-slate-800/60 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 focus-within:bg-white dark:focus-within:bg-slate-800">
                <button
                  v-if="isToday"
                  type="button"
                  @click="stepValue(item, 'stock', -1)"
                  class="px-2.5 py-2 text-gray-500 hover:bg-gray-100 active:bg-gray-200 font-bold text-sm"
                >
                  −
                </button>
                <input
                  v-model.number="item.stock"
                  type="number"
                  inputmode="decimal"
                  step="0.01"
                  min="0"
                  :readonly="!isToday"
                  class="w-full py-2 px-1.5 text-center text-sm font-semibold text-gray-900 bg-transparent outline-none tabular-nums"
                  placeholder="0"
                />
                <button
                  v-if="isToday"
                  type="button"
                  @click="stepValue(item, 'stock', 1)"
                  class="px-2.5 py-2 text-primary-700 hover:bg-primary-50 active:bg-primary-100 font-bold text-sm"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-semibold text-gray-600 mb-1">Sisa Akhir</label>
              <div class="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50/50 dark:bg-slate-800/60 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500 focus-within:bg-white dark:focus-within:bg-slate-800">
                <button
                  v-if="isToday"
                  type="button"
                  @click="stepValue(item, 'remaining', -1)"
                  class="px-2.5 py-2 text-gray-500 hover:bg-gray-100 active:bg-gray-200 font-bold text-sm"
                >
                  −
                </button>
                <input
                  v-model.number="item.remaining"
                  type="number"
                  inputmode="decimal"
                  step="0.01"
                  min="0"
                  :readonly="!isToday"
                  class="w-full py-2 px-1.5 text-center text-sm font-semibold text-gray-900 bg-transparent outline-none tabular-nums"
                  placeholder="0"
                />
                <button
                  v-if="isToday"
                  type="button"
                  @click="stepValue(item, 'remaining', 1)"
                  class="px-2.5 py-2 text-primary-700 hover:bg-primary-50 active:bg-primary-100 font-bold text-sm"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <!-- Usage Helper -->
          <div class="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 tabular-nums">
            <span>Terpakai hari ini</span>
            <span class="font-semibold text-gray-700">
              {{ formatUsage(item) }} {{ getMaterial(item.raw_material_id)?.unit || '' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Sticky Save Footer -->
      <div v-if="isToday && stockItems.length > 0" class="sticky bottom-20 md:bottom-4 z-20 pt-2">
        <button
          @click="handleSave"
          :disabled="!canSave || saving"
          class="w-full bg-primary-600 text-white py-3.5 px-5 rounded-2xl font-semibold hover:bg-primary-700 disabled:opacity-50 shadow-lg shadow-primary-900/15 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <LoadingSpinner v-if="saving" />
          <span v-else>Simpan Stok ({{ stockItems.length }} Bahan)</span>
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { format, subDays } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import type { RawMaterialStock } from '~/types'

interface StockFormItem {
  id: number | null
  raw_material_id: number | null
  stock: number
  remaining: number
}

const store = useRawMaterialStore()
const auth = useAuthStore()
const { loading } = storeToRefs(store)

function getToday() {
  return format(new Date(), 'yyyy-MM-dd')
}

function getYesterday() {
  return format(subDays(new Date(), 1), 'yyyy-MM-dd')
}

const selectedBranch = ref('')
const filterDate = ref(getToday())
const searchQuery = ref('')
const saving = ref(false)
const copyingYesterday = ref(false)
const feedbackMessage = ref('')
const feedbackType = ref<'success' | 'info'>('success')
const stockItems = ref<StockFormItem[]>([])

const selectedDate = computed(() => filterDate.value)
const isToday = computed(() => filterDate.value === getToday())
const effectiveBranch = computed(() => {
  if (auth.isKasir) return String(auth.selectedBranch?.id || '')
  return selectedBranch.value
})

const materials = computed(() => store.materials || [])

const missingMaterialsCount = computed(() => {
  const usedIds = new Set(stockItems.value.map(i => i.raw_material_id).filter(Boolean))
  return materials.value.filter(m => !usedIds.has(m.id)).length
})

const visibleRows = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return stockItems.value
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      if (!q) return true
      if (!item.raw_material_id) return true
      const mat = getMaterial(item.raw_material_id)
      return mat?.name?.toLowerCase().includes(q)
    })
})

const lowStockCount = computed(() => {
  return stockItems.value.filter(item => isItemLow(item)).length
})

const canSave = computed(() => {
  if (!effectiveBranch.value) return false
  if (stockItems.value.length === 0) return false
  return stockItems.value.every(i => i.raw_material_id !== null && i.stock !== null && !Number.isNaN(i.stock) && i.stock >= 0)
})

function getMaterial(materialId: number | null) {
  if (!materialId) return null
  return materials.value.find(m => m.id === materialId) || null
}

function isItemLow(item: StockFormItem) {
  const mat = getMaterial(item.raw_material_id)
  if (!mat || mat.min_stock <= 0) return false
  return Number(item.stock || 0) <= Number(mat.min_stock)
}

function formatUsage(item: StockFormItem) {
  const diff = Number(item.stock || 0) - Number(item.remaining || 0)
  return Math.round(diff * 100) / 100
}

function stepValue(item: StockFormItem, field: 'stock' | 'remaining', delta: number) {
  const next = Math.max(0, Number(item[field] || 0) + delta)
  item[field] = Math.round(next * 100) / 100
}

function formatDate(dateStr: string) {
  return format(new Date(dateStr), 'EEEE, dd MMMM yyyy', { locale: idLocale })
}

function setDatePreset(preset: 'today' | 'yesterday') {
  filterDate.value = preset === 'today' ? getToday() : getYesterday()
  loadStocks()
}

function isMaterialUsed(materialId: number, currentIdx: number): boolean {
  return stockItems.value.some((item, idx) => idx !== currentIdx && item.raw_material_id === materialId)
}

function addItem() {
  stockItems.value.push({ id: null, raw_material_id: null, stock: 0, remaining: 0 })
}

function loadAllMaterials() {
  const usedIds = new Set(stockItems.value.map(i => i.raw_material_id).filter(Boolean))
  for (const m of materials.value) {
    if (!usedIds.has(m.id)) {
      stockItems.value.push({
        id: null,
        raw_material_id: m.id,
        stock: 0,
        remaining: 0,
      })
    }
  }
}

async function copyFromYesterday() {
  if (!effectiveBranch.value) return
  copyingYesterday.value = true
  try {
    const { get } = useApi()
    const res: any = await get('/raw-material-stocks', {
      branch_id: effectiveBranch.value,
      date: getYesterday(),
    })
    const yesterdayStocks: RawMaterialStock[] = res.data || res
    if (!yesterdayStocks.length) {
      feedbackType.value = 'info'
      feedbackMessage.value = 'Belum ada data stok pada tanggal kemarin.'
      return
    }

    const byMaterial = new Map<number, number>()
    for (const s of yesterdayStocks) {
      byMaterial.set(s.raw_material_id, Number(s.remaining || 0))
    }

    if (stockItems.value.length === 0) {
      loadAllMaterials()
    }

    for (const item of stockItems.value) {
      if (item.raw_material_id && byMaterial.has(item.raw_material_id)) {
        item.stock = byMaterial.get(item.raw_material_id)!
      }
    }

    feedbackType.value = 'info'
    feedbackMessage.value = 'Sisa stok kemarin berhasil disalin ke kolom Stok Awal.'
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyalin data kemarin')
  } finally {
    copyingYesterday.value = false
  }
}

async function removeItem(item: StockFormItem, idx: number) {
  if (item.id) {
    if (!confirm('Hapus data stok ini?')) return
    try {
      const { del } = useApi()
      await del(`/raw-material-stocks/${item.id}`)
    } catch (e: any) {
      alert(e?.data?.message || e?.message || 'Gagal menghapus')
      return
    }
  }
  stockItems.value.splice(idx, 1)
}

async function loadStocks() {
  if (!effectiveBranch.value) return
  await store.fetchAll(Number(effectiveBranch.value))
  await store.fetchStocks({
    branch_id: effectiveBranch.value,
    date: selectedDate.value
  })
  prefillStockData()
}

function prefillStockData() {
  if (store.stocks.length > 0) {
    stockItems.value = store.stocks.map(s => ({
      id: s.id,
      raw_material_id: s.raw_material_id,
      stock: Number(s.stock),
      remaining: Number(s.remaining)
    }))
    return
  }

  stockItems.value = []
  if (isToday.value && materials.value.length > 0) {
    loadAllMaterials()
  }
}

async function handleSave() {
  if (!canSave.value) return
  saving.value = true
  try {
    await store.saveBulkStock({
      branch_id: Number(effectiveBranch.value),
      date: selectedDate.value,
      items: stockItems.value.map(i => ({
        raw_material_id: i.raw_material_id!,
        stock: Number(i.stock || 0),
        remaining: Number(i.remaining || 0)
      }))
    })
    await loadStocks()
    feedbackType.value = 'success'
    feedbackMessage.value = 'Stok berhasil disimpan!'
    setTimeout(() => {
      if (feedbackMessage.value === 'Stok berhasil disimpan!') {
        feedbackMessage.value = ''
      }
    }, 4000)
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan')
  } finally {
    saving.value = false
  }
}

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadStocks)

onMounted(() => {
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadStocks)
  if (auth.isKasir && auth.selectedBranch) {
    selectedBranch.value = String(auth.selectedBranch.id)
    loadStocks()
  } else if (auth.user?.branches?.[0]) {
    selectedBranch.value = String(auth.user.branches[0].id)
    loadStocks()
  }
})
</script>

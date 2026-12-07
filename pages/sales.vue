<template>
  <div @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd" class="space-y-4">
    <div v-if="pulling || pullDistance > 0" class="flex justify-center py-2 transition-all" :style="{ height: pulling ? '40px' : pullDistance + 'px' }">
      <LoadingSpinner v-if="pulling" />
      <p v-else-if="pullDistance >= threshold" class="text-xs text-gray-400 self-center">Lepas untuk refresh</p>
      <p v-else class="text-xs text-gray-300 self-center">Tarik ke bawah</p>
    </div>

    <!-- Header & Primary Actions -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <h2 class="text-lg font-bold text-gray-900">Transaksi</h2>
          <span v-if="processingCount > 0" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 tabular-nums">
            {{ processingCount }} diproses
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">{{ formatTanggal(filterDate) }}</p>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="sale.cartCount > 0"
          @click="sale.openCart()"
          class="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-amber-100 active:scale-95 transition-all"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
          <span>Keranjang ({{ sale.cartCount }})</span>
        </button>

        <button
          v-if="isToday"
          @click="openProductPicker"
          class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Transaksi Baru</span>
        </button>
      </div>
    </div>

    <!-- Filter & Search Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div class="lg:col-span-4">
          <template v-if="!auth.isKasir">
            <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
            <select
              v-model="selectedBranch"
              @change="loadSales"
              class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
            >
              <option value="">Semua Cabang</option>
              <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
            </select>
          </template>
          <div v-else-if="auth.selectedBranch" class="flex items-center gap-2 px-3.5 py-2 bg-primary-50 border border-primary-200 rounded-xl">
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
            @change="loadSales"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          />
        </div>

        <div class="sm:col-span-2 lg:col-span-4">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cari Transaksi</label>
          <div class="relative">
            <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Kode, produk, atau kasir..."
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

      <!-- Status Tabs -->
      <div class="flex items-center gap-1.5 pt-1 overflow-x-auto">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          @click="statusFilter = tab.key"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors"
          :class="statusFilter === tab.key ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          <span>{{ tab.label }}</span>
          <span
            class="px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums"
            :class="statusFilter === tab.key ? 'bg-white/20 text-white' : 'bg-white text-gray-700'"
          >
            {{ tab.count }}
          </span>
        </button>
      </div>
    </div>

    <!-- Summary Strip + Split Bar -->
    <div v-if="!loading && sales.length > 0" class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
        <div class="rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 text-white p-3.5">
          <div class="flex items-center justify-between text-[11px] text-primary-100">
            <span>Total Omset</span>
            <span class="font-semibold bg-white/15 px-2 py-0.5 rounded-full tabular-nums">{{ sales.length }} trx</span>
          </div>
          <p class="text-base sm:text-lg font-bold mt-1 tabular-nums">{{ formatRupiah(totalSales) }}</p>
        </div>

        <div class="rounded-xl bg-emerald-50/80 border border-emerald-100 p-3.5">
          <div class="flex items-center justify-between text-[11px] text-emerald-700">
            <span class="font-medium">Cash</span>
            <span class="font-semibold bg-emerald-100 px-2 py-0.5 rounded-full tabular-nums">{{ cashPercent }}%</span>
          </div>
          <p class="text-base sm:text-lg font-bold text-emerald-800 mt-1 tabular-nums">{{ formatRupiah(totalCash) }}</p>
        </div>

        <div class="rounded-xl bg-purple-50/80 border border-purple-100 p-3.5">
          <div class="flex items-center justify-between text-[11px] text-purple-700">
            <span class="font-medium">QRIS</span>
            <span class="font-semibold bg-purple-100 px-2 py-0.5 rounded-full tabular-nums">{{ qrisPercent }}%</span>
          </div>
          <p class="text-base sm:text-lg font-bold text-purple-800 mt-1 tabular-nums">{{ formatRupiah(totalQris) }}</p>
        </div>
      </div>

      <div class="h-2 w-full rounded-full bg-gray-100 overflow-hidden flex">
        <div class="bg-emerald-500 transition-all duration-500" :style="{ width: cashPercent + '%' }" />
        <div class="bg-purple-500 transition-all duration-500" :style="{ width: qrisPercent + '%' }" />
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <div v-if="sales.length === 0" class="bg-white rounded-2xl border border-gray-200 flex flex-col items-center justify-center py-16 px-4 text-center">
        <div class="w-16 h-16 bg-primary-50 text-primary-500 rounded-2xl flex items-center justify-center mb-4">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        </div>
        <p class="text-gray-800 font-semibold mb-1 text-sm">Belum ada transaksi pada tanggal ini</p>
        <p class="text-xs text-gray-400 mb-4">{{ isToday ? 'Tekan tombol "+ Transaksi Baru" untuk mulai mencatat order' : 'Coba pilih tanggal atau cabang lain' }}</p>
        <button
          v-if="isToday"
          @click="openProductPicker"
          class="bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-primary-700 active:scale-95 transition-all"
        >
          + Transaksi Baru
        </button>
      </div>

      <EmptyState v-else-if="filteredSales.length === 0" message="Tidak ada transaksi yang cocok dengan filter" />

      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        <div
          v-for="s in filteredSales"
          :key="s.id"
          class="bg-white rounded-2xl border p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          :class="s.status === 'processing' ? 'border-amber-200 border-l-4 border-l-amber-400' : 'border-gray-200'"
        >
          <div>
            <!-- Card Header -->
            <div class="flex items-start justify-between gap-2 mb-3">
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <p class="text-sm font-bold text-gray-900 truncate">{{ s.kode }}</p>
                  <span class="text-[11px] font-medium text-gray-400 tabular-nums shrink-0">{{ formatJam(s.date_time || s.created_at) }}</span>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap mt-1.5">
                  <span
                    v-if="s.payment_type"
                    class="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    :class="s.payment_type.name === 'Cash' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'"
                  >
                    {{ s.payment_type.name }}
                  </span>
                  <span v-if="s.branch" class="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{{ s.branch.name }}</span>
                  <span v-if="s.created_user" class="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{{ s.created_user.name }}</span>
                </div>
              </div>

              <span
                class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0"
                :class="s.status === 'done' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-200'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="s.status === 'done' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'" />
                {{ s.status === 'done' ? 'Selesai' : 'Diproses' }}
              </span>
            </div>

            <!-- Items -->
            <div v-if="s.items?.length" class="rounded-xl bg-gray-50/80 border border-gray-100 p-3 mb-3 space-y-1.5">
              <div v-for="item in s.items" :key="item.id" class="flex items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded-md bg-white border border-gray-200 text-[11px] font-bold text-gray-700 tabular-nums shrink-0">
                    {{ item.qty }}x
                  </span>
                  <span class="text-gray-800 font-medium truncate">{{ item.product?.name }}</span>
                </div>
                <span class="text-gray-600 font-semibold tabular-nums shrink-0">{{ formatRupiah(item.subtotal) }}</span>
              </div>
            </div>
          </div>

          <!-- Footer Actions & Total -->
          <div class="pt-3 border-t border-gray-100 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs text-gray-500">Total Pembayaran</span>
              <p class="text-base font-bold text-gray-900 tabular-nums">{{ formatRupiah(s.total) }}</p>
            </div>

            <div v-if="s.status === 'processing'" class="flex items-center gap-1.5">
              <button
                @click="completingSale = s"
                class="flex-1 inline-flex items-center justify-center gap-1 text-xs font-semibold py-2 px-3 rounded-xl bg-primary-600 text-white hover:bg-primary-700 active:scale-95 transition-all"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Selesaikan
              </button>
              <button
                @click="confirmChangePayment(s)"
                class="text-xs font-medium py-2 px-3 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95 transition-all"
              >
                Metode
              </button>
              <button
                @click="confirmDelete(s)"
                class="text-xs font-medium py-2 px-3 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 transition-all"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <ProductPicker v-model="showProductPicker" :branch-id="pickerBranchId" />

    <SaleCart />

    <!-- Delete Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="deletingSale" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="deletingSale = null" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div class="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-1">Hapus Transaksi?</h3>
            <p class="text-sm text-gray-500 mb-6">Transaksi <strong>{{ deletingSale.kode }}</strong> akan dihapus permanen.</p>
            <div class="flex gap-3">
              <button @click="deletingSale = null" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleDelete" :disabled="deleting" class="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-red-600 disabled:opacity-50 transition-colors">
                {{ deleting ? 'Menghapus...' : 'Hapus' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Complete Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="completingSale" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="completingSale = null" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div class="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-1">Selesaikan Transaksi?</h3>
            <p class="text-sm text-gray-500 mb-2">Transaksi <strong>{{ completingSale.kode }}</strong> akan ditandai selesai.</p>
            <p class="text-base font-bold text-primary-700 mb-6 tabular-nums">{{ formatRupiah(completingSale.total) }}</p>
            <div class="flex gap-3">
              <button @click="completingSale = null" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleComplete" :disabled="completing" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors">
                {{ completing ? 'Menyelesaikan...' : 'Selesaikan' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Change Payment Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="changingPaymentSale" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="changingPaymentSale = null" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-1">Ubah Metode Pembayaran</h3>
            <p class="text-sm text-gray-500 mb-4">Transaksi <strong>{{ changingPaymentSale.kode }}</strong></p>

            <div class="grid grid-cols-2 gap-2.5 mb-6">
              <button
                v-for="pt in sale.paymentTypes"
                :key="pt.id"
                type="button"
                @click="changePaymentTypeId = pt.id"
                class="p-3.5 rounded-xl border-2 text-left transition-all"
                :class="changePaymentTypeId === pt.id ? 'border-primary-600 bg-primary-50/70' : 'border-gray-200 hover:border-gray-300'"
              >
                <p class="text-sm font-bold" :class="changePaymentTypeId === pt.id ? 'text-primary-700' : 'text-gray-800'">{{ pt.name }}</p>
                <p class="text-[11px] text-gray-500 mt-0.5">{{ pt.name === 'Cash' ? 'Pembayaran tunai' : 'Pembayaran non-tunai' }}</p>
              </button>
            </div>

            <div class="flex gap-3">
              <button @click="changingPaymentSale = null" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleChangePayment" :disabled="!changePaymentTypeId || changingPayment" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors">
                {{ changingPayment ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { format, subDays } from 'date-fns'
import { id } from 'date-fns/locale'
import type { Sale } from '~/types'

const sale = useSaleStore()
const auth = useAuthStore()
const { sales, loading } = storeToRefs(sale)

function getToday() {
  return format(new Date(), 'yyyy-MM-dd')
}

function getYesterday() {
  return format(subDays(new Date(), 1), 'yyyy-MM-dd')
}

const showProductPicker = ref(false)
const selectedBranch = ref('')
const filterDate = ref(getToday())
const searchQuery = ref('')
const statusFilter = ref<'all' | 'processing' | 'done'>('all')

const isToday = computed(() => filterDate.value === getToday())
const processingCount = computed(() => sales.value.filter(s => s.status === 'processing').length)
const doneCount = computed(() => sales.value.filter(s => s.status === 'done').length)

const statusTabs = computed(() => [
  { key: 'all' as const, label: 'Semua', count: sales.value.length },
  { key: 'processing' as const, label: 'Diproses', count: processingCount.value },
  { key: 'done' as const, label: 'Selesai', count: doneCount.value },
])

const filteredSales = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return sales.value.filter((s) => {
    if (statusFilter.value !== 'all' && s.status !== statusFilter.value) return false
    if (!q) return true
    if (s.kode?.toLowerCase().includes(q)) return true
    if (s.created_user?.name?.toLowerCase().includes(q)) return true
    if (s.branch?.name?.toLowerCase().includes(q)) return true
    return s.items?.some(item => item.product?.name?.toLowerCase().includes(q))
  })
})

const totalCash = computed(() => sales.value.filter(s => s.payment_type?.name === 'Cash').reduce((sum, s) => sum + Number(s.total), 0))
const totalQris = computed(() => sales.value.filter(s => s.payment_type?.name === 'QRIS').reduce((sum, s) => sum + Number(s.total), 0))
const totalSales = computed(() => sales.value.reduce((sum, s) => sum + Number(s.total), 0))

const cashPercent = computed(() => {
  const total = totalCash.value + totalQris.value
  if (total <= 0) return 0
  return Math.round((totalCash.value / total) * 100)
})

const qrisPercent = computed(() => {
  const total = totalCash.value + totalQris.value
  if (total <= 0) return 0
  return 100 - cashPercent.value
})

const pickerBranchId = computed(() => auth.isKasir ? auth.selectedBranch?.id : (selectedBranch.value ? Number(selectedBranch.value) : undefined))
const deletingSale = ref<Sale | null>(null)
const deleting = ref(false)
const completingSale = ref<Sale | null>(null)
const completing = ref(false)
const changingPaymentSale = ref<Sale | null>(null)
const changingPayment = ref(false)
const changePaymentTypeId = ref<number | null>(null)

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

function formatTanggal(date: Date | string) {
  return format(new Date(date), 'EEEE, dd MMMM yyyy', { locale: id })
}

function formatJam(dateStr: string) {
  return format(new Date(dateStr), 'HH:mm', { locale: id })
}

function setDatePreset(preset: 'today' | 'yesterday') {
  filterDate.value = preset === 'today' ? getToday() : getYesterday()
  loadSales()
}

function openProductPicker() {
  showProductPicker.value = true
}

function confirmDelete(s: Sale) {
  deletingSale.value = s
}

function confirmChangePayment(s: Sale) {
  changePaymentTypeId.value = s.payment_type_id || null
  changingPaymentSale.value = s
}

async function handleComplete() {
  if (!completingSale.value) return
  completing.value = true
  try {
    await sale.updateStatus(completingSale.value.id, 'done')
    completingSale.value = null
  } catch (e: any) {
    alert(e.message || 'Gagal menyelesaikan transaksi')
  } finally {
    completing.value = false
  }
}

async function handleDelete() {
  if (!deletingSale.value) return
  deleting.value = true
  try {
    await sale.remove(deletingSale.value.id)
    deletingSale.value = null
  } catch (e: any) {
    alert(e.message || 'Gagal menghapus transaksi')
  } finally {
    deleting.value = false
  }
}

async function handleChangePayment() {
  if (!changingPaymentSale.value || !changePaymentTypeId.value) return
  changingPayment.value = true
  try {
    await sale.updatePaymentType(changingPaymentSale.value.id, changePaymentTypeId.value)
    changingPaymentSale.value = null
    changePaymentTypeId.value = null
  } catch (e: any) {
    alert(e.message || 'Gagal mengubah metode pembayaran')
  } finally {
    changingPayment.value = false
  }
}

async function fetchPaymentTypes() {
  if (sale.paymentTypes.length === 0) {
    await sale.fetchPaymentTypes()
  }
}

function loadSales() {
  const params: Record<string, any> = { date_from: filterDate.value, date_to: filterDate.value }
  const branchId = auth.isKasir ? auth.selectedBranch?.id : (selectedBranch.value ? Number(selectedBranch.value) : undefined)
  if (branchId) params.branch_id = branchId
  sale.fetchAll(params)
}

onMounted(() => {
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadSales)
  loadSales()
  fetchPaymentTypes()
})

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadSales)
</script>

<style scoped>
.slide-up-enter-active, .slide-up-leave-active {
  transition: transform 0.25s ease;
}
.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(100%);
}
</style>

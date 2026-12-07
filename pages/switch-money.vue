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
        <h2 class="text-lg font-bold text-gray-900">Tukar Uang</h2>
        <p class="text-xs text-gray-500 mt-0.5">{{ months[filterMonth - 1] }} {{ filterYear }} · {{ store.switches.length }} transaksi tukar uang</p>
      </div>
      <button
        @click="openForm()"
        class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
        </svg>
        <span>Tukar Uang</span>
      </button>
    </div>

    <!-- Filter Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div class="lg:col-span-4">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
          <select
            v-model="selectedBranch"
            @change="loadSwitches"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="">Pilih Cabang</option>
            <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>

        <div class="lg:col-span-2">
          <label class="block text-xs font-medium text-gray-700 mb-1">Bulan</label>
          <select v-model="filterMonth" @change="loadSwitches" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option v-for="(m, i) in months" :key="i" :value="i + 1">{{ m }}</option>
          </select>
        </div>

        <div class="lg:col-span-2">
          <label class="block text-xs font-medium text-gray-700 mb-1">Tahun</label>
          <select v-model="filterYear" @change="loadSwitches" class="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>

        <div class="sm:col-span-2 lg:col-span-4">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cari Catatan</label>
          <div class="relative">
            <svg class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Keterangan atau nama user..."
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

      <!-- Direction Filter Chips -->
      <div class="flex flex-wrap items-center gap-1.5 pt-1">
        <button
          v-for="tab in directionTabs"
          :key="tab.key"
          type="button"
          @click="filterDirection = tab.key"
          class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          :class="filterDirection === tab.key ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          {{ tab.label }} ({{ tab.count }})
        </button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <!-- Informative Summary Strip -->
      <div v-if="store.switches.length > 0" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div class="bg-white rounded-2xl border border-emerald-200 p-4 shadow-sm">
          <div class="flex items-center justify-between text-xs text-emerald-700">
            <span class="font-semibold">Cash → Cashless</span>
            <span class="bg-emerald-50 px-2 py-0.5 rounded-full font-bold tabular-nums">{{ toCashlessCount }}x</span>
          </div>
          <p class="text-lg font-bold text-gray-900 mt-1 tabular-nums">{{ formatRupiah(toCashlessTotal) }}</p>
          <p class="text-[11px] text-gray-500 mt-0.5">Cash berkurang, Cashless bertambah</p>
        </div>

        <div class="bg-white rounded-2xl border border-blue-200 p-4 shadow-sm">
          <div class="flex items-center justify-between text-xs text-blue-700">
            <span class="font-semibold">Cashless → Cash</span>
            <span class="bg-blue-50 px-2 py-0.5 rounded-full font-bold tabular-nums">{{ toCashCount }}x</span>
          </div>
          <p class="text-lg font-bold text-gray-900 mt-1 tabular-nums">{{ formatRupiah(toCashTotal) }}</p>
          <p class="text-[11px] text-gray-500 mt-0.5">Cashless berkurang, Cash bertambah</p>
        </div>

        <div class="bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-2xl p-4 shadow-sm">
          <p class="text-xs font-medium text-primary-100">Dampak Saldo Bersih</p>
          <div class="mt-2 space-y-1 text-xs sm:text-sm tabular-nums">
            <div class="flex items-center justify-between">
              <span class="text-primary-100">Cash</span>
              <span class="font-bold">{{ formatSignedRupiah(netCash) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-primary-100">Cashless</span>
              <span class="font-bold">{{ formatSignedRupiah(netCashless) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="store.switches.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState message="Belum ada tukar uang pada bulan ini" />
      </div>

      <EmptyState v-else-if="filteredSwitches.length === 0" message="Tidak ada data tukar uang yang cocok dengan filter" />

      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        <div
          v-for="s in filteredSwitches"
          :key="s.id"
          class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-primary-300 hover:shadow-md transition-all flex flex-col justify-between gap-3"
        >
          <div>
            <div class="flex items-start justify-between gap-2 mb-2">
              <div class="min-w-0">
                <p class="text-sm font-semibold text-gray-900 leading-snug">{{ s.name }}</p>
                <p class="text-[11px] text-gray-500 mt-0.5 tabular-nums">{{ formatDateTime(s.created_at) }}</p>
              </div>
              <p class="text-sm sm:text-base font-bold text-gray-900 shrink-0 tabular-nums">{{ formatRupiah(s.amount) }}</p>
            </div>

            <div class="flex items-center gap-1.5 flex-wrap">
              <span
                class="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                :class="s.from === 'cash' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'"
              >
                {{ labelOf(s.from) }} → {{ labelOf(s.to) }}
              </span>
              <span v-if="s.branch" class="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{{ s.branch.name }}</span>
              <span v-if="s.user" class="text-[11px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full">{{ s.user.name }}</span>
            </div>
          </div>

          <div class="pt-2.5 border-t border-gray-100 flex items-center justify-end gap-2">
            <button
              @click="openForm(s)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit
            </button>
            <button
              @click="confirmDelete(s)"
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
            <h3 class="text-lg font-semibold text-gray-900 mb-4">{{ editing ? 'Edit' : 'Tambah' }} Tukar Uang</h3>
            <div class="space-y-3">
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Keterangan</label>
                <input v-model="formName" type="text" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Contoh: Setor kas ke bank" />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1.5">Arah Tukar Uang</label>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    @click="setDirection('cash', 'cashless')"
                    class="py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all"
                    :class="formFrom === 'cash' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'"
                  >
                    Cash → Cashless
                  </button>
                  <button
                    type="button"
                    @click="setDirection('cashless', 'cash')"
                    class="py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all"
                    :class="formFrom === 'cashless' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'"
                  >
                    Cashless → Cash
                  </button>
                </div>
              </div>

              <div>
                <div class="flex items-center justify-between mb-1">
                  <label class="block text-xs font-medium text-gray-700">Jumlah</label>
                  <span class="text-xs font-semibold text-primary-700 tabular-nums">{{ formatRupiah(Number(formAmount) || 0) }}</span>
                </div>
                <input v-model="formAmount" type="number" min="1" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none tabular-nums" placeholder="0" />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Tanggal</label>
                <input v-model="formDate" type="date" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button @click="showForm = false" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleSave" :disabled="!formName || !formAmount || !formDate || formFrom === formTo || saving" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors">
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
        <div v-if="deletingSwitch" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="deletingSwitch = null" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div class="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 mb-1">Hapus Tukar Uang?</h3>
            <p class="text-sm text-gray-500 mb-6">Tukar uang <strong>{{ deletingSwitch.name }}</strong> akan dihapus.</p>
            <div class="flex gap-3">
              <button @click="deletingSwitch = null" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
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
import type { SwitchMoney } from '~/types'

const store = useSwitchMoneyStore()
const auth = useAuthStore()
const { loading } = storeToRefs(store)

const selectedBranch = ref('')
const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i)
const filterMonth = ref(new Date().getMonth() + 1)
const filterYear = ref(new Date().getFullYear())
const searchQuery = ref('')
const filterDirection = ref<'all' | 'to_cashless' | 'to_cash'>('all')

function getToday() {
  return format(new Date(), 'yyyy-MM-dd')
}

const showForm = ref(false)
const editing = ref<SwitchMoney | null>(null)
const formName = ref('')
const formFrom = ref('cash')
const formTo = ref('cashless')
const formAmount = ref('')
const formDate = ref(getToday())
const saving = ref(false)
const deletingSwitch = ref<SwitchMoney | null>(null)
const deleting = ref(false)

const toCashlessItems = computed(() => store.switches.filter(s => s.from === 'cash' && s.to === 'cashless'))
const toCashItems = computed(() => store.switches.filter(s => s.from === 'cashless' && s.to === 'cash'))
const toCashlessCount = computed(() => toCashlessItems.value.length)
const toCashCount = computed(() => toCashItems.value.length)
const toCashlessTotal = computed(() => toCashlessItems.value.reduce((sum, s) => sum + Number(s.amount), 0))
const toCashTotal = computed(() => toCashItems.value.reduce((sum, s) => sum + Number(s.amount), 0))
const netCash = computed(() => toCashTotal.value - toCashlessTotal.value)
const netCashless = computed(() => toCashlessTotal.value - toCashTotal.value)

const directionTabs = computed(() => [
  { key: 'all' as const, label: 'Semua', count: store.switches.length },
  { key: 'to_cashless' as const, label: 'Cash → Cashless', count: toCashlessCount.value },
  { key: 'to_cash' as const, label: 'Cashless → Cash', count: toCashCount.value },
])

const filteredSwitches = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.switches.filter((s) => {
    if (filterDirection.value === 'to_cashless' && !(s.from === 'cash' && s.to === 'cashless')) return false
    if (filterDirection.value === 'to_cash' && !(s.from === 'cashless' && s.to === 'cash')) return false
    if (!q) return true
    return s.name.toLowerCase().includes(q) || (s.user?.name || '').toLowerCase().includes(q)
  })
})

function setDirection(from: string, to: string) {
  formFrom.value = from
  formTo.value = to
}

function labelOf(value: string) {
  return value === 'cash' ? 'Cash' : 'Cashless'
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

function formatSignedRupiah(value: number) {
  if (!value) return formatRupiah(0)
  return (value > 0 ? '+' : '-') + formatRupiah(Math.abs(value))
}

function formatDateTime(dateStr: string) {
  return format(new Date(dateStr), 'dd MMM yyyy · HH:mm', { locale: id })
}

function openForm(s?: SwitchMoney) {
  if (s) {
    editing.value = s
    formName.value = s.name
    formFrom.value = s.from
    formTo.value = s.to
    formAmount.value = String(s.amount)
    formDate.value = format(new Date(s.created_at), 'yyyy-MM-dd')
  } else {
    editing.value = null
    formName.value = ''
    formFrom.value = 'cash'
    formTo.value = 'cashless'
    formAmount.value = ''
    formDate.value = getToday()
  }
  showForm.value = true
}

async function handleSave() {
  if (!formName.value || !formAmount.value || !formDate.value || formFrom.value === formTo.value || !selectedBranch.value) return
  saving.value = true
  try {
    if (editing.value) {
      await store.updateSwitchMoney(editing.value.id, {
        name: formName.value,
        from: formFrom.value,
        to: formTo.value,
        amount: Number(formAmount.value),
        date: formDate.value,
      })
    } else {
      await store.createSwitchMoney({
        name: formName.value,
        from: formFrom.value,
        to: formTo.value,
        amount: Number(formAmount.value),
        branch_id: Number(selectedBranch.value),
        date: formDate.value,
      })
    }
    showForm.value = false
    await loadSwitches()
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan')
  } finally {
    saving.value = false
  }
}

function confirmDelete(s: SwitchMoney) {
  deletingSwitch.value = s
}

async function handleDelete() {
  if (!deletingSwitch.value) return
  deleting.value = true
  try {
    await store.deleteSwitchMoney(deletingSwitch.value.id)
    deletingSwitch.value = null
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menghapus')
  } finally {
    deleting.value = false
  }
}

async function loadSwitches() {
  if (!selectedBranch.value) return
  await store.fetchSwitchMoneys({ branch_id: selectedBranch.value, month: filterMonth.value, year: filterYear.value })
}

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadSwitches)

onMounted(() => {
  if (!auth.isSuperAdmin && !auth.isOwner) {
    navigateTo('/')
    return
  }
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadSwitches)
  if (auth.user?.branches?.[0]) {
    selectedBranch.value = String(auth.user.branches[0].id)
    loadSwitches()
  }
})
</script>

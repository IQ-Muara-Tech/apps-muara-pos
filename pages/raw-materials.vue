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
          <h1 class="text-lg font-bold text-gray-900">Bahan Baku</h1>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 tabular-nums">
            {{ filteredMaterials.length }} item
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">Kelola master bahan baku dan batas stok minimum</p>
      </div>

      <div class="flex items-center gap-2">
        <NuxtLink
          to="/raw-material-stocks"
          class="inline-flex items-center gap-1.5 bg-white border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-gray-50 active:scale-95 transition-all"
        >
          <span>Input Stok</span>
          <span>→</span>
        </NuxtLink>
        <button
          @click="openCreate"
          class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Tambah Bahan</span>
        </button>
      </div>
    </div>

    <!-- Filter Card -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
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
            placeholder="Cari nama bahan..."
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

      <!-- Unit Filter Chips -->
      <div v-if="availableUnits.length > 0" class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <button
          type="button"
          @click="filterUnit = ''"
          class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
          :class="filterUnit === '' ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          Semua Satuan ({{ rawMaterialStore.materials.length }})
        </button>
        <button
          v-for="u in availableUnits"
          :key="u"
          type="button"
          @click="filterUnit = u"
          class="px-3 py-1.5 rounded-lg text-xs font-medium uppercase whitespace-nowrap transition-colors"
          :class="filterUnit === u ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          {{ u }}
        </button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <div v-if="filteredMaterials.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState :message="rawMaterialStore.materials.length === 0 ? 'Belum ada bahan baku' : 'Bahan baku tidak ditemukan'" />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="material in filteredMaterials"
          :key="material.id"
          @click="openEdit(material)"
          class="bg-white rounded-2xl border border-gray-200 p-4 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-start gap-3 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div class="min-w-0">
                <h3 class="font-semibold text-gray-900 text-sm sm:text-base truncate">{{ material.name }}</h3>
                <div class="flex items-center gap-1.5 flex-wrap mt-1">
                  <span class="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-orange-50 text-orange-700">
                    {{ material.unit }}
                  </span>
                  <span v-if="material.branch" class="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {{ material.branch.name }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-2.5 border-t border-gray-100 flex items-center justify-between">
            <span class="text-xs text-gray-500 tabular-nums">
              Min. Stok: <strong class="text-gray-800">{{ material.min_stock }} {{ material.unit }}</strong>
            </span>
            <button
              type="button"
              @click.stop="openEdit(material)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit
            </button>
          </div>
        </div>
      </div>
    </template>

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="closeModal" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">{{ isEditing ? 'Edit' : 'Tambah' }} Bahan Baku</h3>
            <div class="space-y-3">
              <div v-if="!isEditing && !auth.isKasir">
                <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
                <select v-model="form.branch_id" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
                  <option value="" disabled>Pilih cabang</option>
                  <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
                </select>
              </div>
              <div v-else>
                <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
                <p class="text-sm font-medium text-gray-700 px-3.5 py-2.5 bg-gray-50 border border-gray-100 rounded-xl">
                  {{ auth.isKasir ? auth.selectedBranch?.name : auth.user?.branches?.find(b => b.id == Number(form.branch_id))?.name }}
                </p>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-700 mb-1">Nama Bahan</label>
                <input v-model="form.name" type="text" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" placeholder="Contoh: Daging Kebab" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium text-gray-700 mb-1">Satuan</label>
                  <select v-model="form.unit" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
                    <option value="kg">Kg</option>
                    <option value="ltr">Liter</option>
                    <option value="pcs">Pcs</option>
                    <option value="gram">Gram</option>
                    <option value="galon">Galon</option>
                    <option value="ikat">Ikat</option>
                    <option value="pack">Pack</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-700 mb-1">Min. Stok</label>
                  <input v-model.number="form.min_stock" type="number" min="0" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none tabular-nums" />
                </div>
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button @click="closeModal" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleSubmit" :disabled="!form.name || !form.branch_id || saving" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors">
                {{ saving ? 'Menyimpan...' : (isEditing ? 'Simpan' : 'Tambah') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type { RawMaterial } from '~/types'

const rawMaterialStore = useRawMaterialStore()
const auth = useAuthStore()

const loading = ref(true)
const saving = ref(false)
const search = ref('')
const filterUnit = ref('')
const selectedBranch = ref('')
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({ name: '', unit: 'kg', min_stock: 0, branch_id: '' })

const availableUnits = computed(() => {
  const units = new Set<string>()
  for (const m of rawMaterialStore.materials) {
    if (m.unit) units.add(m.unit)
  }
  return Array.from(units)
})

const filteredMaterials = computed(() => {
  const q = search.value.trim().toLowerCase()
  return rawMaterialStore.materials.filter((m) => {
    if (filterUnit.value && m.unit !== filterUnit.value) return false
    if (!q) return true
    return m.name.toLowerCase().includes(q)
  })
})

function loadData() {
  const branchId = auth.isKasir ? auth.selectedBranch?.id : (selectedBranch.value ? Number(selectedBranch.value) : undefined)
  rawMaterialStore.fetchAll(branchId)
}

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadData)

function openCreate() {
  isEditing.value = false
  editingId.value = null
  form.name = ''
  form.unit = 'kg'
  form.min_stock = 0
  form.branch_id = auth.isKasir
    ? String(auth.selectedBranch?.id || '')
    : (selectedBranch.value || String(auth.user?.branches?.[0]?.id || ''))
  showModal.value = true
}

function openEdit(material: RawMaterial) {
  isEditing.value = true
  editingId.value = material.id
  form.name = material.name
  form.unit = material.unit
  form.min_stock = material.min_stock
  form.branch_id = String(material.branch_id)
  showModal.value = true
}

function closeModal() { showModal.value = false }

async function handleSubmit() {
  if (!form.name || !form.branch_id) return
  saving.value = true
  try {
    if (isEditing.value && editingId.value) {
      await rawMaterialStore.update(editingId.value, { ...form, branch_id: Number(form.branch_id) })
    } else {
      await rawMaterialStore.create({ ...form, branch_id: Number(form.branch_id) })
    }
    closeModal()
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan')
  } finally { saving.value = false }
}

onMounted(async () => {
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadData)
  const branchId = auth.isKasir ? auth.selectedBranch?.id : undefined
  await rawMaterialStore.fetchAll(branchId)
  loading.value = false
})
</script>

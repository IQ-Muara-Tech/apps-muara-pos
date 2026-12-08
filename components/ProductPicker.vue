<template>
  <Teleport to="body">
    <Transition name="slide-up">
      <div v-if="modelValue" class="fixed inset-0 z-40 flex flex-col md:items-center md:justify-center md:p-4">
        <div class="fixed inset-0 bg-black/50 backdrop-blur-[1px]" @click="emit('update:modelValue', false)" />
        <div class="relative bg-gray-50 w-full h-full md:max-w-3xl md:max-h-[90vh] md:rounded-2xl md:shadow-2xl flex flex-col overflow-hidden">
          <!-- Header -->
          <div class="bg-white flex items-center justify-between px-4 py-3.5 border-b border-gray-200 shrink-0">
            <div class="flex items-center gap-2.5">
              <button
                @click="emit('update:modelValue', false)"
                class="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div>
                <h3 class="font-bold text-gray-900 text-sm sm:text-base leading-tight">Pilih Produk</h3>
                <p class="text-[11px] text-gray-500 tabular-nums">{{ filteredProducts.length }} produk tersedia</p>
              </div>
            </div>

            <button
              @click="sale.openCart()"
              class="relative inline-flex items-center gap-2 bg-primary-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-primary-700 active:scale-95 transition-all shadow-sm"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              <span>Keranjang</span>
              <span v-if="sale.cartCount" class="bg-white text-primary-700 text-[11px] rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center font-bold tabular-nums">
                {{ sale.cartCount }}
              </span>
            </button>
          </div>

          <!-- Search & Category Filter Chips -->
          <div class="bg-white px-4 pt-3 pb-3 border-b border-gray-100 space-y-2.5 shrink-0">
            <div class="relative">
              <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                v-model="search"
                type="text"
                placeholder="Cari nama produk..."
                class="w-full pl-10 pr-9 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-gray-50 dark:bg-slate-800/70 focus:bg-white dark:focus:bg-slate-800 transition-colors"
              />
              <button
                v-if="search"
                @click="search = ''"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div v-if="productCategories.length > 0" class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                @click="selectedCategoryId = null"
                class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
                :class="selectedCategoryId === null ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                Semua
              </button>
              <button
                v-for="cat in productCategories"
                :key="cat.id"
                type="button"
                @click="selectedCategoryId = cat.id"
                class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
                :class="selectedCategoryId === cat.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
              >
                {{ cat.name }}
              </button>
            </div>
          </div>

          <!-- Product Grid -->
          <div class="flex-1 overflow-y-auto p-4">
            <LoadingSpinner v-if="productStore.loading" />
            <div v-else-if="filteredProducts.length === 0" class="flex flex-col items-center justify-center py-14 text-center">
              <div class="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 mb-3">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <p class="text-sm font-medium text-gray-600">Produk tidak ditemukan</p>
              <p class="text-xs text-gray-400 mt-0.5">Coba ubah kata kunci atau kategori</p>
            </div>

            <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div
                v-for="prod in filteredProducts"
                :key="prod.id"
                @click="addToCart(prod)"
                class="relative bg-white rounded-2xl border p-3.5 text-left cursor-pointer transition-all flex flex-col justify-between min-h-[108px] select-none"
                :class="getCartQty(prod.id) > 0
                  ? 'border-primary-500 ring-1 ring-primary-500/30 bg-primary-50/20 shadow-sm'
                  : 'border-gray-200 hover:border-primary-300 hover:shadow-sm active:scale-[0.98]'"
              >
                <div>
                  <div class="flex items-start justify-between gap-1.5 mb-1.5">
                    <span class="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 truncate max-w-[75%]">
                      {{ prod.category?.name || 'Menu' }}
                    </span>
                    <span
                      v-if="getCartQty(prod.id) > 0"
                      class="min-w-[20px] h-5 px-1.5 rounded-full bg-primary-600 text-white text-[11px] font-bold flex items-center justify-center tabular-nums"
                    >
                      {{ getCartQty(prod.id) }}
                    </span>
                  </div>
                  <p class="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">{{ prod.name }}</p>
                </div>

                <div class="mt-3 flex items-center justify-between gap-1">
                  <p class="text-xs sm:text-sm font-bold text-primary-700 tabular-nums">{{ formatRupiah(prod.price) }}</p>

                  <div v-if="getCartQty(prod.id) > 0" @click.stop class="flex items-center gap-1 bg-white border border-primary-200 rounded-lg p-0.5">
                    <button
                      type="button"
                      @click="decrementProduct(prod.id)"
                      class="w-6 h-6 flex items-center justify-center rounded-md text-primary-700 hover:bg-primary-50 active:scale-90 transition-all"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" /></svg>
                    </button>
                    <button
                      type="button"
                      @click="addToCart(prod)"
                      class="w-6 h-6 flex items-center justify-center rounded-md bg-primary-600 text-white hover:bg-primary-700 active:scale-90 transition-all"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Sticky Bottom Cart Summary -->
          <div v-if="sale.cartCount" class="bg-white border-t border-gray-200 px-4 py-3 shrink-0">
            <button
              @click="sale.openCart()"
              class="w-full bg-primary-600 text-white px-4 py-3 rounded-xl font-semibold hover:bg-primary-700 active:scale-[0.99] transition-all flex items-center justify-between shadow-sm"
            >
              <div class="flex items-center gap-2 text-xs sm:text-sm">
                <span class="bg-white/20 px-2 py-0.5 rounded-lg font-bold tabular-nums">{{ sale.cartCount }} item</span>
                <span class="font-bold tabular-nums">{{ formatRupiah(sale.cartTotal) }}</span>
              </div>
              <span class="text-xs sm:text-sm font-semibold">Lihat Keranjang →</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { Product } from '~/types'

const props = defineProps<{ modelValue: boolean; branchId?: number }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const sale = useSaleStore()
const productStore = useProductStore()
const { products } = storeToRefs(productStore)

const search = ref('')
const selectedCategoryId = ref<number | null>(null)

const productCategories = computed(() => {
  const map = new Map<number, string>()
  for (const p of products.value) {
    if (p.category?.id && p.category?.name && !map.has(p.category.id)) {
      map.set(p.category.id, p.category.name)
    }
  }
  return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
})

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase()
  return products.value.filter((p: Product) => {
    if (selectedCategoryId.value !== null && p.category_id !== selectedCategoryId.value) return false
    if (!q) return true
    return p.name.toLowerCase().includes(q)
  })
})

function getCartQty(productId: number) {
  return sale.cart.find(item => item.product_id === productId)?.qty || 0
}

function decrementProduct(productId: number) {
  const idx = sale.cart.findIndex(item => item.product_id === productId)
  if (idx !== -1) {
    sale.updateQty(idx, sale.cart[idx].qty - 1)
  }
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

function addToCart(prod: Product) {
  sale.addToCart(prod, 1)
}

watch(() => props.modelValue, (val) => {
  if (val) {
    search.value = ''
    selectedCategoryId.value = null
    productStore.fetchAll(props.branchId ? { branch_id: props.branchId } : undefined)
  }
})
</script>

<style scoped>
.slide-up-enter-active, .slide-up-leave-active {
  transition: transform 0.25s ease;
}
.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(100%);
}
</style>

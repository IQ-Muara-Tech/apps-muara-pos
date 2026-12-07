<template>
  <Teleport to="body">
    <Transition name="cart">
      <div v-if="sale.cartOpen" class="fixed inset-0 z-50 flex justify-end" @click.self="sale.closeCart()">
        <div class="fixed inset-0 bg-black/50 backdrop-blur-[1px]" @click="sale.closeCart()" />
        <div class="relative bg-gray-50 w-full max-w-md sm:m-2 sm:rounded-2xl flex flex-col h-full sm:h-[calc(100%-16px)] shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="bg-white flex items-center justify-between px-4 py-3.5 border-b border-gray-200 shrink-0">
            <div class="flex items-center gap-2">
              <h2 class="text-base font-bold text-gray-900">Keranjang</h2>
              <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 tabular-nums">
                {{ sale.cartCount }} item
              </span>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                v-if="sale.cart.length > 0"
                type="button"
                @click="sale.clearCart()"
                class="text-xs font-medium text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                Kosongkan
              </button>
              <button @click="sale.closeCart()" class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Cart Items -->
          <div class="flex-1 overflow-y-auto p-4 space-y-2.5">
            <div
              v-for="(item, index) in sale.cart"
              :key="item.product_id || index"
              class="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm"
            >
              <div class="flex items-start justify-between gap-2 mb-2.5">
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-gray-900 truncate">{{ item.product?.name }}</p>
                  <p class="text-xs text-gray-500 tabular-nums">@ {{ formatRupiah(item.price) }}</p>
                </div>
                <button
                  type="button"
                  @click="sale.removeFromCart(index)"
                  class="p-1 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <div class="flex items-center justify-between">
                <div class="inline-flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                  <button
                    type="button"
                    @click="sale.updateQty(index, item.qty - 1)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm hover:bg-gray-50 active:scale-95 transition-all"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" /></svg>
                  </button>
                  <span class="text-sm font-bold text-gray-900 w-8 text-center tabular-nums">{{ item.qty }}</span>
                  <button
                    type="button"
                    @click="sale.updateQty(index, item.qty + 1)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm hover:bg-gray-50 active:scale-95 transition-all"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
                  </button>
                </div>

                <p class="text-sm font-bold text-primary-700 tabular-nums">{{ formatRupiah(item.subtotal) }}</p>
              </div>
            </div>

            <EmptyState v-if="sale.cart.length === 0" message="Keranjang masih kosong" />
          </div>

          <!-- Checkout Panel -->
          <div class="bg-white border-t border-gray-200 p-4 space-y-3 shrink-0">
            <div v-if="!auth.isKasir && !auth.selectedBranch">
              <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
              <select
                v-model="checkoutBranchId"
                class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
              >
                <option value="" disabled>Pilih cabang</option>
                <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
              </select>
            </div>

            <div v-if="backdate">
              <label class="block text-xs font-medium text-gray-700 mb-1">Tanggal & Waktu Transaksi <span class="text-red-500">*</span></label>
              <input
                v-model="backdateDateTime"
                type="datetime-local"
                required
                class="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-700 mb-1.5">Metode Pembayaran</label>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="pt in sale.paymentTypes"
                  :key="pt.id"
                  type="button"
                  @click="sale.selectedPaymentTypeId = pt.id"
                  class="flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all"
                  :class="sale.selectedPaymentTypeId === pt.id
                    ? 'border-primary-600 bg-primary-50/70'
                    : 'border-gray-200 hover:border-gray-300 bg-white'"
                >
                  <span
                    class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    :class="pt.name === 'Cash' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'"
                  >
                    <svg v-if="pt.name === 'Cash'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                  </span>
                  <div class="min-w-0">
                    <p class="text-xs sm:text-sm font-bold truncate" :class="sale.selectedPaymentTypeId === pt.id ? 'text-primary-800' : 'text-gray-800'">
                      {{ pt.name }}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div class="rounded-xl bg-primary-50/70 border border-primary-100 px-3.5 py-2.5 flex items-center justify-between">
              <span class="text-xs sm:text-sm font-medium text-primary-900">Total Pembayaran</span>
              <span class="text-lg font-bold text-primary-700 tabular-nums">{{ formatRupiah(sale.cartTotal) }}</span>
            </div>

            <p v-if="error" class="text-xs text-rose-600 font-medium">{{ error }}</p>

            <button
              @click="checkout"
              :disabled="sale.cart.length === 0 || loading || !canCheckout"
              class="w-full bg-primary-600 text-white py-3.5 rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99] transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <LoadingSpinner v-if="loading" />
              <span v-else>Bayar · {{ formatRupiah(sale.cartTotal) }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ backdate?: boolean }>(), { backdate: false })
const sale = useSaleStore()
const auth = useAuthStore()
const loading = ref(false)
const error = ref('')
const checkoutBranchId = ref<number | null>(null)
const backdateDateTime = ref('')

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

const effectiveBranchId = computed(() => {
  if (auth.selectedBranch) return auth.selectedBranch.id
  if (checkoutBranchId.value) return checkoutBranchId.value
  return null
})

const canCheckout = computed(() => !!effectiveBranchId.value && !!sale.selectedPaymentTypeId && (!props.backdate || !!backdateDateTime.value))

onMounted(async () => {
  if (sale.paymentTypes.length === 0) {
    await sale.fetchPaymentTypes()
  }
})

async function checkout() {
  if (!effectiveBranchId.value) {
    error.value = 'Pilih cabang terlebih dahulu'
    return
  }
  if (!sale.selectedPaymentTypeId) {
    error.value = 'Pilih metode pembayaran'
    return
  }
  if (props.backdate && !backdateDateTime.value) {
    error.value = 'Isi tanggal & waktu transaksi'
    return
  }
  error.value = ''
  loading.value = true
  try {
    await sale.create({
      branch_id: effectiveBranchId.value,
      payment_type_id: sale.selectedPaymentTypeId,
      date_time: props.backdate && backdateDateTime.value ? backdateDateTime.value.replace('T', ' ') + ':00' : undefined,
      status: props.backdate ? 'done' : undefined,
      items: sale.cart.map(item => ({
        product_id: item.product_id,
        qty: item.qty,
        price: item.price,
        subtotal: item.subtotal
      }))
    })
    checkoutBranchId.value = null
    sale.selectedPaymentTypeId = null
    backdateDateTime.value = ''
    sale.closeCart()
  } catch (e: any) {
    error.value = e.message || 'Gagal membuat transaksi'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.cart-enter-active,
.cart-leave-active {
  transition: all 0.3s ease;
}
.cart-enter-from,
.cart-leave-to {
  opacity: 0;
}
</style>

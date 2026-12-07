<template>
  <div @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
    <div v-if="pulling || pullDistance > 0" class="flex justify-center py-2 transition-all" :style="{ height: pulling ? '40px' : pullDistance + 'px' }">
      <LoadingSpinner v-if="pulling" />
      <p v-else-if="pullDistance >= threshold" class="text-xs text-gray-400 self-center">Lepas untuk refresh</p>
      <p v-else class="text-xs text-gray-300 self-center">Tarik ke bawah</p>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h2 class="text-lg font-bold text-gray-900">Laporan Penjualan</h2>
        <p class="text-xs text-gray-500 mt-0.5">{{ periodLabel }}</p>
      </div>
      <div class="flex items-center gap-2">
        <button @click="openBackdate" class="bg-primary-600 text-white px-3 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-primary-700 active:scale-95 transition-all flex items-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          <span>Backdate</span>
        </button>
        <button @click="openExportModal" class="bg-green-600 text-white px-3 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-green-700 active:scale-95 transition-all flex items-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          <span>Export</span>
        </button>
      </div>
    </div>

    <!-- Filter Panel -->
    <div class="bg-white rounded-xl border border-gray-200 p-4 mb-4 space-y-3">
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          v-for="preset in presets"
          :key="preset.key"
          @click="applyPreset(preset.key)"
          class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
          :class="activePreset === preset.key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          {{ preset.label }}
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div v-if="!auth.isKasir">
          <label class="block text-xs font-medium text-gray-700 mb-1">Cabang</label>
          <select v-model="selectedBranch" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option value="">Semua Cabang</option>
            <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1">Metode Pembayaran</label>
          <select v-model="selectedPaymentType" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option value="">Semua Metode</option>
            <option v-for="pt in paymentTypes" :key="pt.id" :value="pt.id">{{ pt.name }}</option>
          </select>
        </div>

        <template v-if="filterMode === 'month'">
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Bulan</label>
            <select v-model="month" @change="onMonthYearChange" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
              <option value="">Semua Bulan</option>
              <option v-for="(m, i) in months" :key="i" :value="i + 1">{{ m }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Tahun</label>
            <select v-model="year" @change="onMonthYearChange" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
              <option value="">Semua Tahun</option>
              <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
            </select>
          </div>
        </template>

        <template v-else>
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Dari Tanggal</label>
            <input v-model="dateFrom" @change="onDateRangeChange" type="date" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Sampai Tanggal</label>
            <input v-model="dateTo" @change="onDateRangeChange" type="date" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
        </template>
      </div>

      <div class="flex items-center justify-end gap-2 pt-1">
        <button @click="resetFilters" :disabled="loading" class="px-4 py-2 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          Reset
        </button>
        <button @click="loadReport" :disabled="loading" class="flex-1 sm:flex-none sm:min-w-[140px] bg-primary-600 text-white px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors flex items-center justify-center">
          <LoadingSpinner v-if="loading" />
          <span v-else>Tampilkan</span>
        </button>
      </div>
    </div>

    <LoadingSpinner v-if="loading && !report" />

    <template v-else-if="report">
      <!-- KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div class="bg-primary-50 rounded-xl p-3.5 border border-primary-100">
          <p class="text-[11px] sm:text-xs text-primary-600 font-medium">Total Transaksi</p>
          <p class="text-lg sm:text-xl font-bold text-primary-700 mt-1 tabular-nums">{{ report.summary?.total_sales || 0 }}</p>
        </div>
        <div class="bg-green-50 rounded-xl p-3.5 border border-green-100">
          <p class="text-[11px] sm:text-xs text-green-600 font-medium">Total Pendapatan</p>
          <p class="text-sm sm:text-lg font-bold text-green-700 mt-1 tabular-nums">{{ formatRupiah(report.summary?.total_revenue || 0) }}</p>
        </div>
        <div class="bg-rose-50 rounded-xl p-3.5 border border-rose-100">
          <p class="text-[11px] sm:text-xs text-rose-600 font-medium">Total Pengeluaran</p>
          <p class="text-sm sm:text-lg font-bold text-rose-700 mt-1 tabular-nums">{{ formatRupiah(report.summary?.total_expenditure || 0) }}</p>
        </div>
        <div class="bg-blue-50 rounded-xl p-3.5 border border-blue-100">
          <p class="text-[11px] sm:text-xs text-blue-600 font-medium">Pendapatan Bersih</p>
          <p class="text-sm sm:text-lg font-bold text-blue-700 mt-1 tabular-nums">{{ formatRupiah(report.summary?.net_income || 0) }}</p>
        </div>
      </div>

      <!-- Rekonsiliasi Cash & Cashless (Sebelum & Setelah Switch Money) -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        <div class="lg:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 class="text-sm font-semibold text-gray-900">Perhitungan Cash & Cashless</h3>
              <p class="text-[11px] text-gray-500">Ringkasan sebelum dan setelah tukar uang</p>
            </div>
            <span class="text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
              Total Bersih: <strong class="text-gray-900 tabular-nums">{{ formatRupiah(summary.net_income) }}</strong>
            </span>
          </div>

          <div class="divide-y divide-gray-100 text-xs sm:text-sm">
            <div class="grid grid-cols-12 gap-2 px-4 py-2.5 bg-gray-50/80 text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
              <div class="col-span-4">Keterangan</div>
              <div class="col-span-4 text-right text-emerald-700">Cash</div>
              <div class="col-span-4 text-right text-purple-700">Cashless</div>
            </div>

            <div class="grid grid-cols-12 gap-2 px-4 py-2.5 items-center">
              <div class="col-span-4 text-gray-700 font-medium">Pendapatan</div>
              <div class="col-span-4 text-right font-semibold text-gray-900 tabular-nums">{{ formatRupiah(summary.revenue_cash) }}</div>
              <div class="col-span-4 text-right font-semibold text-gray-900 tabular-nums">{{ formatRupiah(summary.revenue_qris) }}</div>
            </div>

            <div class="grid grid-cols-12 gap-2 px-4 py-2.5 items-center">
              <div class="col-span-4 text-gray-700 font-medium">Pengeluaran</div>
              <div class="col-span-4 text-right font-medium text-rose-600 tabular-nums">-{{ formatRupiah(summary.expenditure_cash) }}</div>
              <div class="col-span-4 text-right font-medium text-rose-600 tabular-nums">-{{ formatRupiah(summary.expenditure_cashless) }}</div>
            </div>

            <div class="grid grid-cols-12 gap-2 px-4 py-2.5 items-center bg-gray-50/50">
              <div class="col-span-4 text-gray-600 font-medium">Sebelum Tukar</div>
              <div class="col-span-4 text-right font-semibold text-gray-800 tabular-nums">{{ formatRupiah(summary.net_cash_before_switch) }}</div>
              <div class="col-span-4 text-right font-semibold text-gray-800 tabular-nums">{{ formatRupiah(summary.net_cashless_before_switch) }}</div>
            </div>

            <div class="grid grid-cols-12 gap-2 px-4 py-2.5 items-center">
              <div class="col-span-4 text-cyan-700 font-medium">Tukar Uang</div>
              <div class="col-span-4 text-right font-semibold tabular-nums" :class="switchNetColor(switchSummary.net_cash)">
                {{ formatSignedRupiah(switchSummary.net_cash) }}
              </div>
              <div class="col-span-4 text-right font-semibold tabular-nums" :class="switchNetColor(switchSummary.net_cashless)">
                {{ formatSignedRupiah(switchSummary.net_cashless) }}
              </div>
            </div>

            <div class="grid grid-cols-12 gap-2 px-4 py-3 items-center bg-blue-50/70">
              <div class="col-span-4 font-bold text-gray-900">Setelah Tukar</div>
              <div class="col-span-4 text-right font-bold text-emerald-700 text-sm sm:text-base tabular-nums">{{ formatRupiah(summary.net_cash) }}</div>
              <div class="col-span-4 text-right font-bold text-purple-700 text-sm sm:text-base tabular-nums">{{ formatRupiah(summary.net_cashless) }}</div>
            </div>
          </div>
        </div>

        <!-- Detail Mutasi Switch Money -->
        <div class="bg-white rounded-xl border border-gray-200 p-4 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div>
                <h3 class="text-sm font-semibold text-gray-900">Detail Tukar Uang</h3>
                <p class="text-[11px] text-gray-500">Mutasi saldo antar metode</p>
              </div>
              <NuxtLink to="/switch-money" class="text-xs font-medium text-primary-600 hover:text-primary-700">
                Kelola →
              </NuxtLink>
            </div>

            <div class="space-y-2.5">
              <div class="rounded-lg bg-emerald-50/70 border border-emerald-100 p-3 flex items-center justify-between">
                <div>
                  <p class="text-xs font-medium text-gray-800">Cash → Cashless</p>
                  <p class="text-[11px] text-gray-500">Cash berkurang, Cashless bertambah</p>
                </div>
                <p class="text-sm font-bold text-gray-900 tabular-nums">{{ formatRupiah(switchSummary.to_cashless) }}</p>
              </div>

              <div class="rounded-lg bg-blue-50/70 border border-blue-100 p-3 flex items-center justify-between">
                <div>
                  <p class="text-xs font-medium text-gray-800">Cashless → Cash</p>
                  <p class="text-[11px] text-gray-500">Cashless berkurang, Cash bertambah</p>
                </div>
                <p class="text-sm font-bold text-gray-900 tabular-nums">{{ formatRupiah(switchSummary.to_cash) }}</p>
              </div>
            </div>
          </div>

          <div class="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
            <span class="text-gray-500">Selisih Bersih</span>
            <div class="flex items-center gap-3 font-semibold tabular-nums">
              <span :class="switchNetColor(switchSummary.net_cash)">Cash {{ formatSignedRupiah(switchSummary.net_cash) }}</span>
              <span :class="switchNetColor(switchSummary.net_cashless)">Cashless {{ formatSignedRupiah(switchSummary.net_cashless) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Detail Transaksi -->
      <div class="bg-white rounded-xl border border-gray-200 p-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-semibold text-gray-900">Detail Transaksi</h3>
            <span class="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 tabular-nums">{{ filteredSales.length }}</span>
          </div>
          <div class="relative w-full sm:w-64">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari kode, kasir, atau produk..."
              class="w-full pl-3 pr-8 py-1.5 border border-gray-300 rounded-lg text-xs sm:text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
            >
              ✕
            </button>
          </div>
        </div>

        <EmptyState v-if="filteredSales.length === 0" message="Tidak ada data transaksi pada filter ini" />

        <template v-else>
          <!-- Mobile Cards -->
          <div class="grid grid-cols-1 gap-3 md:hidden">
            <div v-for="s in visibleSales" :key="s.id" class="rounded-xl border border-gray-200 p-3.5 bg-gray-50/40">
              <div class="flex items-start justify-between gap-2 mb-2">
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-gray-900 truncate">{{ s.kode }}</p>
                  <p class="text-[11px] text-gray-500">{{ formatDate(s.date_time || s.created_at) }}</p>
                  <div class="flex items-center gap-1.5 flex-wrap mt-1">
                    <span v-if="s.payment_type" class="text-[11px] font-medium px-2 py-0.5 rounded-full" :class="s.payment_type.name === 'Cash' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'">
                      {{ s.payment_type.name }}
                    </span>
                    <span v-if="s.branch" class="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{{ s.branch.name }}</span>
                    <span v-if="s.created_user" class="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{{ s.created_user.name }}</span>
                  </div>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-sm font-bold text-gray-900 tabular-nums">{{ formatRupiah(s.total) }}</p>
                  <span class="text-[11px] font-medium" :class="s.status === 'done' ? 'text-green-600' : 'text-amber-600'">
                    {{ s.status === 'done' ? 'Selesai' : 'Diproses' }}
                  </span>
                </div>
              </div>
              <div v-if="s.items?.length" class="mt-2 pt-2 border-t border-gray-200/70 space-y-1">
                <div v-for="item in s.items" :key="item.id" class="flex items-center justify-between text-xs gap-2">
                  <span class="text-gray-700 truncate">{{ item.product?.name }}</span>
                  <span class="text-gray-500 shrink-0 tabular-nums">x{{ item.qty }} · {{ formatRupiah(item.subtotal) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Desktop Table -->
          <div class="hidden md:block overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-gray-200 text-[11px] font-semibold text-gray-500 uppercase tracking-wide bg-gray-50/70">
                  <th class="py-2.5 px-3">Kode</th>
                  <th class="py-2.5 px-3">Waktu</th>
                  <th class="py-2.5 px-3">Cabang & Kasir</th>
                  <th class="py-2.5 px-3">Metode</th>
                  <th class="py-2.5 px-3">Item</th>
                  <th class="py-2.5 px-3 text-right">Total</th>
                  <th class="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 text-xs">
                <tr v-for="s in visibleSales" :key="s.id" class="hover:bg-gray-50/70 transition-colors align-top">
                  <td class="py-2.5 px-3 font-semibold text-gray-900 whitespace-nowrap">{{ s.kode }}</td>
                  <td class="py-2.5 px-3 text-gray-500 whitespace-nowrap tabular-nums">{{ formatDate(s.date_time || s.created_at) }}</td>
                  <td class="py-2.5 px-3">
                    <p class="font-medium text-gray-800">{{ s.branch?.name || '-' }}</p>
                    <p class="text-[11px] text-gray-500">{{ s.created_user?.name || '-' }}</p>
                  </td>
                  <td class="py-2.5 px-3 whitespace-nowrap">
                    <span v-if="s.payment_type" class="text-[11px] font-medium px-2 py-0.5 rounded-full" :class="s.payment_type.name === 'Cash' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'">
                      {{ s.payment_type.name }}
                    </span>
                  </td>
                  <td class="py-2.5 px-3 min-w-[200px]">
                    <div v-if="s.items?.length" class="space-y-0.5">
                      <div v-for="item in s.items" :key="item.id" class="flex items-center justify-between gap-3 text-gray-700">
                        <span class="truncate">{{ item.product?.name }}</span>
                        <span class="text-gray-400 shrink-0 tabular-nums">x{{ item.qty }} · {{ formatRupiah(item.subtotal) }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="py-2.5 px-3 text-right font-bold text-gray-900 whitespace-nowrap tabular-nums">{{ formatRupiah(s.total) }}</td>
                  <td class="py-2.5 px-3 text-center whitespace-nowrap">
                    <span class="text-[11px] font-medium px-2 py-0.5 rounded-full" :class="s.status === 'done' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'">
                      {{ s.status === 'done' ? 'Selesai' : 'Diproses' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="filteredSales.length > visibleCount" class="mt-4 flex justify-center">
            <button
              @click="visibleCount += 20"
              class="px-4 py-2 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Tampilkan lebih banyak ({{ filteredSales.length - visibleCount }} tersisa)
            </button>
          </div>
        </template>
      </div>
    </template>

    <ProductPicker v-model="showBackdatePicker" :branch-id="backdateBranchId" />
    <SaleCart :backdate="true" />

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showExportModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/40" @click="showExportModal = false" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Export Laporan</h3>
            <p class="text-xs text-gray-500 mb-4">* Yang bisa di-export hanya transaksi yang statusnya sudah diselesaikan</p>
            <div class="space-y-3">
              <div class="flex gap-2">
                <label class="flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer">
                  <input type="radio" v-model="exportMode" value="month" class="text-primary-600" />
                  Bulan & Tahun
                </label>
                <label class="flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer">
                  <input type="radio" v-model="exportMode" value="range" class="text-primary-600" />
                  Range Tanggal
                </label>
              </div>

              <div v-if="exportMode === 'month'" class="flex gap-2">
                <div class="flex-1">
                  <label class="block text-xs font-medium text-gray-700 mb-1">Bulan</label>
                  <select v-model="exportMonth" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
                    <option v-for="(m, i) in months" :key="i" :value="i + 1">{{ m }}</option>
                  </select>
                </div>
                <div class="flex-1">
                  <label class="block text-xs font-medium text-gray-700 mb-1">Tahun</label>
                  <select v-model="exportYear" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
                    <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
                  </select>
                </div>
              </div>

              <div v-if="exportMode === 'range'" class="flex gap-2">
                <div class="flex-1">
                  <label class="block text-xs font-medium text-gray-700 mb-1">Dari Tanggal</label>
                  <input v-model="exportDateFrom" type="date" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                </div>
                <div class="flex-1">
                  <label class="block text-xs font-medium text-gray-700 mb-1">Sampai</label>
                  <input v-model="exportDateTo" type="date" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
                </div>
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button @click="showExportModal = false" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
              <button @click="handleExport" :disabled="exporting" class="flex-1 bg-green-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors">
                {{ exporting ? 'Mendownload...' : 'Download Excel' }}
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

const reportStore = useReportStore()
const sale = useSaleStore()
const auth = useAuthStore()
const { reportData: report, loading } = storeToRefs(reportStore)

const summary = computed(() => ({
  total_sales: report.value?.summary?.total_sales ?? 0,
  total_revenue: report.value?.summary?.total_revenue ?? 0,
  revenue_cash: report.value?.summary?.revenue_cash ?? 0,
  revenue_qris: report.value?.summary?.revenue_qris ?? 0,
  total_expenditure: report.value?.summary?.total_expenditure ?? 0,
  expenditure_cash: report.value?.summary?.expenditure_cash ?? 0,
  expenditure_cashless: report.value?.summary?.expenditure_cashless ?? 0,
  net_cash_before_switch: report.value?.summary?.net_cash_before_switch ?? 0,
  net_cashless_before_switch: report.value?.summary?.net_cashless_before_switch ?? 0,
  net_cash: report.value?.summary?.net_cash ?? 0,
  net_cashless: report.value?.summary?.net_cashless ?? 0,
  net_income: report.value?.summary?.net_income ?? 0,
}))

const switchSummary = computed(() => ({
  to_cashless: report.value?.switch_summary?.to_cashless ?? 0,
  to_cash: report.value?.switch_summary?.to_cash ?? 0,
  net_cash: report.value?.switch_summary?.net_cash ?? 0,
  net_cashless: report.value?.switch_summary?.net_cashless ?? 0,
}))

const now = new Date()
const selectedBranch = ref('')
const selectedPaymentType = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const month = ref<number | string>(now.getMonth() + 1)
const year = ref<number | string>(now.getFullYear())
const filterMode = ref<'month' | 'range'>('month')
const activePreset = ref<'today' | '7d' | 'month' | 'custom'>('month')

const presets = [
  { key: 'today', label: 'Hari Ini' },
  { key: '7d', label: '7 Hari' },
  { key: 'month', label: 'Bulan Ini' },
  { key: 'custom', label: 'Rentang Tanggal' },
] as const

const paymentTypes = ref<{ id: number; name: string }[]>([])
const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const years = Array.from({ length: 10 }, (_, i) => now.getFullYear() - i)

const searchQuery = ref('')
const visibleCount = ref(20)

const showExportModal = ref(false)
const showBackdatePicker = ref(false)
const exportMode = ref<'month' | 'range'>('month')
const exportMonth = ref(now.getMonth() + 1)
const exportYear = ref(now.getFullYear())
const exportDateFrom = ref('')
const exportDateTo = ref('')
const exporting = ref(false)

const periodLabel = computed(() => {
  if (filterMode.value === 'range' && (dateFrom.value || dateTo.value)) {
    const fromText = dateFrom.value ? format(new Date(dateFrom.value), 'dd MMM yyyy', { locale: id }) : '...'
    const toText = dateTo.value ? format(new Date(dateTo.value), 'dd MMM yyyy', { locale: id }) : '...'
    return `${fromText} – ${toText}`
  }
  if (month.value && year.value) {
    return `${months[Number(month.value) - 1]} ${year.value}`
  }
  if (year.value) return `Tahun ${year.value}`
  return 'Semua Periode'
})

const filteredSales = computed(() => {
  const list = report.value?.sales || []
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return list
  return list.filter((s) => {
    if (s.kode?.toLowerCase().includes(q)) return true
    if (s.created_user?.name?.toLowerCase().includes(q)) return true
    if (s.branch?.name?.toLowerCase().includes(q)) return true
    return s.items?.some(item => item.product?.name?.toLowerCase().includes(q))
  })
})

const visibleSales = computed(() => filteredSales.value.slice(0, visibleCount.value))

watch(searchQuery, () => {
  visibleCount.value = 20
})

function formatDateInput(d: Date) {
  return format(d, 'yyyy-MM-dd')
}

function applyPreset(preset: 'today' | '7d' | 'month' | 'custom') {
  activePreset.value = preset
  const today = new Date()
  if (preset === 'today') {
    filterMode.value = 'range'
    const todayStr = formatDateInput(today)
    dateFrom.value = todayStr
    dateTo.value = todayStr
    month.value = ''
    year.value = ''
    loadReport()
  } else if (preset === '7d') {
    filterMode.value = 'range'
    dateFrom.value = formatDateInput(subDays(today, 6))
    dateTo.value = formatDateInput(today)
    month.value = ''
    year.value = ''
    loadReport()
  } else if (preset === 'month') {
    filterMode.value = 'month'
    dateFrom.value = ''
    dateTo.value = ''
    month.value = today.getMonth() + 1
    year.value = today.getFullYear()
    loadReport()
  } else {
    filterMode.value = 'range'
    if (!dateFrom.value) dateFrom.value = formatDateInput(today)
    if (!dateTo.value) dateTo.value = formatDateInput(today)
    month.value = ''
    year.value = ''
  }
}

function onMonthYearChange() {
  activePreset.value = 'month'
  dateFrom.value = ''
  dateTo.value = ''
}

function onDateRangeChange() {
  activePreset.value = 'custom'
  month.value = ''
  year.value = ''
}

function resetFilters() {
  selectedBranch.value = ''
  selectedPaymentType.value = ''
  searchQuery.value = ''
  applyPreset('month')
}

function openExportModal() {
  if (filterMode.value === 'range' && dateFrom.value && dateTo.value) {
    exportMode.value = 'range'
    exportDateFrom.value = dateFrom.value
    exportDateTo.value = dateTo.value
  } else {
    exportMode.value = 'month'
    exportMonth.value = Number(month.value) || now.getMonth() + 1
    exportYear.value = Number(year.value) || now.getFullYear()
  }
  showExportModal.value = true
}

async function handleExport() {
  exporting.value = true
  try {
    const params = new URLSearchParams()
    if (exportMode.value === 'month') {
      params.append('month', String(exportMonth.value))
      params.append('year', String(exportYear.value))
    } else {
      if (!exportDateFrom.value || !exportDateTo.value) {
        alert('Isi tanggal dari dan sampai')
        return
      }
      params.append('date_from', exportDateFrom.value)
      params.append('date_to', exportDateTo.value)
    }
    if (selectedBranch.value) params.append('branch_id', selectedBranch.value)

    const token = auth.token || ''
    const config = useRuntimeConfig()

    const response = await fetch(`${config.public.apiBase}/reports/sales/export?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
    })
    if (!response.ok) {
      throw new Error('Gagal mengunduh file Excel')
    }
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = exportMode.value === 'month'
      ? `Laporan_Penjualan_${months[exportMonth.value - 1]}_${exportYear.value}.xlsx`
      : `Laporan_Penjualan_${exportDateFrom.value}_sd_${exportDateTo.value}.xlsx`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    showExportModal.value = false
  } catch (e: any) {
    alert(e.message || 'Gagal export')
  } finally {
    exporting.value = false
  }
}

const backdateBranchId = computed(() => auth.isKasir ? auth.selectedBranch?.id : (selectedBranch.value ? Number(selectedBranch.value) : undefined))

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

function formatSignedRupiah(value: number) {
  if (!value) return formatRupiah(0)
  return (value > 0 ? '+' : '-') + formatRupiah(Math.abs(value))
}

function switchNetColor(value: number) {
  if (value > 0) return 'text-emerald-600'
  if (value < 0) return 'text-rose-600'
  return 'text-gray-500'
}

function formatDate(dateStr: string) {
  return format(new Date(dateStr), 'dd/MM/yy HH:mm', { locale: id })
}

function openBackdate() {
  showBackdatePicker.value = true
}

async function loadReport() {
  visibleCount.value = 20
  const params: Record<string, any> = {}
  if (selectedBranch.value) params.branch_id = selectedBranch.value
  if (selectedPaymentType.value) params.payment_type_id = selectedPaymentType.value
  if (dateFrom.value) params.date_from = dateFrom.value
  if (dateTo.value) params.date_to = dateTo.value
  if (month.value) params.month = Number(month.value)
  if (year.value) params.year = Number(year.value)
  await reportStore.fetchSales(params)
}

async function fetchPaymentTypes() {
  const { get } = useApi()
  const data: any = await get('/type-payments')
  paymentTypes.value = data.data || data
}

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadReport)

onMounted(() => {
  if (auth.isKasir) {
    navigateTo('/')
    return
  }
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadReport)
  fetchPaymentTypes()
  loadReport()
})

watch(showBackdatePicker, (val) => {
  if (!val && sale.cart.length === 0) {
    loadReport()
  }
})

watch(() => sale.cartOpen, (open) => {
  if (!open && sale.cart.length === 0 && showBackdatePicker.value) {
    showBackdatePicker.value = false
    loadReport()
  }
})
</script>

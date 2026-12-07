<template>
  <div @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd" class="space-y-5">
    <div v-if="pulling || pullDistance > 0" class="flex justify-center py-2 transition-all" :style="{ height: pulling ? '40px' : pullDistance + 'px' }">
      <LoadingSpinner v-if="pulling" />
      <p v-else-if="pullDistance >= threshold" class="text-xs text-gray-400 self-center">Lepas untuk refresh</p>
      <p v-else class="text-xs text-gray-300 self-center">Tarik ke bawah</p>
    </div>

    <!-- Top Context Bar: Date + Branch Selector -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex items-center gap-2 text-xs text-gray-500">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 font-medium">
          <svg class="w-3.5 h-3.5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {{ todayFormatted }}
        </span>
      </div>

      <div class="w-full sm:w-64">
        <select
          v-if="!auth.isKasir"
          v-model="selectedBranch"
          @change="refreshData"
          class="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium text-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white shadow-sm"
        >
          <option value="">Semua Cabang</option>
          <option v-for="b in auth.user?.branches" :key="b.id" :value="b.id">{{ b.name }}</option>
        </select>
        <div v-else-if="auth.selectedBranch" class="flex items-center gap-2 px-3.5 py-2 bg-primary-50 border border-primary-200 rounded-xl">
          <svg class="w-4 h-4 text-primary-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span class="text-xs sm:text-sm font-semibold text-primary-700 truncate">{{ auth.selectedBranch.name }}</span>
        </div>
      </div>
    </div>

    <!-- Hero Revenue Card -->
    <div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-primary-700 to-teal-900 text-white p-5 sm:p-6 shadow-lg shadow-primary-900/10">
      <div class="pointer-events-none absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/10" />
      <div class="pointer-events-none absolute -left-8 -bottom-12 w-36 h-36 rounded-full bg-white/5" />

      <div class="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap mb-1.5">
            <p class="text-xs sm:text-sm text-primary-100 font-medium">{{ greeting }}, <span class="text-white font-semibold">{{ auth.user?.name || 'User' }}</span></p>
            <span v-if="auth.user?.role?.name" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/15 text-white border border-white/15">
              {{ auth.user.role.name }}
            </span>
          </div>

          <p class="text-xs text-primary-100/90 mt-2">Pendapatan Hari Ini</p>
          <div v-if="initialLoading" class="h-9 w-48 bg-white/20 rounded-lg animate-pulse mt-1" />
          <p v-else class="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5 tabular-nums">
            {{ formatRupiah(summary.today_revenue) }}
          </p>

          <div class="flex items-center gap-2 flex-wrap mt-3">
            <span class="inline-flex items-center gap-1.5 text-xs bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-lg font-medium tabular-nums">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-300" />
              {{ summary.today_sales }} transaksi selesai
            </span>
            <span class="inline-flex items-center gap-1.5 text-xs bg-white/10 backdrop-blur-sm px-2.5 py-1 rounded-lg text-primary-50 tabular-nums">
              Rata-rata: <strong class="text-white">{{ formatRupiah(averageOrderValue) }}</strong>
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2.5 shrink-0">
          <NuxtLink
            to="/sales"
            class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-white dark:bg-white text-primary-700 dark:text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-50 active:scale-95 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition-all"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Transaksi
          </NuxtLink>
          <NuxtLink
            v-if="!auth.isKasir"
            to="/reports"
            class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-white/15 hover:bg-white/25 text-white border border-white/20 active:scale-95 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Laporan
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Payment Channel Split (Cash vs QRIS) -->
    <div class="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-xs sm:text-sm font-semibold text-gray-900">Komposisi Pembayaran Hari Ini</h2>
        <span class="text-[11px] text-gray-500 tabular-nums">
          Cash {{ cashShare }}% · QRIS {{ qrisShare }}%
        </span>
      </div>

      <!-- Dual Split Bar -->
      <div class="h-2.5 w-full rounded-full bg-gray-100 overflow-hidden flex mb-3.5">
        <div
          class="bg-emerald-500 transition-all duration-500"
          :style="{ width: cashShare + '%' }"
        />
        <div
          class="bg-purple-500 transition-all duration-500"
          :style="{ width: qrisShare + '%' }"
        />
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </span>
              <span class="text-xs font-medium text-emerald-800 truncate">Cash</span>
            </div>
            <span class="text-[11px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full tabular-nums">{{ cashShare }}%</span>
          </div>
          <p class="text-base sm:text-lg font-bold text-emerald-900 mt-2 tabular-nums">{{ formatRupiah(summary.today_cash) }}</p>
        </div>

        <div class="rounded-xl bg-purple-50/70 border border-purple-100 p-3.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </span>
              <span class="text-xs font-medium text-purple-800 truncate">QRIS</span>
            </div>
            <span class="text-[11px] font-semibold text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-full tabular-nums">{{ qrisShare }}%</span>
          </div>
          <p class="text-base sm:text-lg font-bold text-purple-900 mt-2 tabular-nums">{{ formatRupiah(summary.today_qris) }}</p>
        </div>
      </div>
    </div>

    <!-- Kasir Bonus Progress Tracker -->
    <div
      v-if="auth.isKasir"
      class="rounded-2xl border p-4 transition-all"
      :class="kasirBonusReached ? 'bg-gradient-to-r from-amber-50 via-yellow-50 to-emerald-50 dark:from-amber-950/50 dark:via-slate-900 dark:to-emerald-950/40 border-amber-200' : 'bg-white border-gray-200'"
    >
      <div class="flex items-center justify-between gap-2 mb-2">
        <div class="flex items-center gap-2">
          <span
            class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            :class="kasirBonusReached ? 'bg-amber-100 text-amber-700' : 'bg-primary-50 text-primary-600'"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <div>
            <p class="text-xs sm:text-sm font-semibold text-gray-900">
              {{ kasirBonusReached ? 'Selamat! Kamu mendapatkan bonus Rp10.000 hari ini' : 'Target Bonus Harian Kasir' }}
            </p>
            <p class="text-[11px] text-gray-500 tabular-nums">
              {{ kasirBonusReached ? 'Target omset Rp400.000 tercapai' : `Kurang ${formatRupiah(Math.max(0, KASIR_BONUS_TARGET - summary.today_revenue))} lagi untuk bonus Rp10.000` }}
            </p>
          </div>
        </div>
        <span
          class="text-xs font-bold px-2.5 py-1 rounded-full shrink-0 tabular-nums"
          :class="kasirBonusReached ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'"
        >
          {{ kasirBonusPercent }}%
        </span>
      </div>
      <div class="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-500"
          :class="kasirBonusReached ? 'bg-emerald-500' : 'bg-primary-500'"
          :style="{ width: kasirBonusPercent + '%' }"
        />
      </div>
    </div>

    <!-- Akses Cepat Menu -->
    <div>
      <div class="flex items-center justify-between mb-2.5">
        <h2 class="text-sm font-semibold text-gray-900">Akses Cepat</h2>
        <span class="text-[11px] text-gray-400">{{ menus.length }} menu</span>
      </div>
      <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
        <NuxtLink
          v-for="menu in menus"
          :key="menu.to"
          :to="menu.to"
          class="relative bg-white rounded-2xl border border-gray-200/90 p-3.5 flex flex-col items-center justify-center gap-2 min-h-[88px] hover:border-primary-300 hover:shadow-sm active:scale-95 transition-all"
        >
          <span
            v-if="menu.badge"
            class="absolute top-2 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
          >
            {{ menu.badge }}
          </span>
          <div class="w-10 h-10 rounded-xl flex items-center justify-center" :class="menu.bgClass">
            <component :is="menu.icon" class="w-5 h-5" :class="menu.iconClass" />
          </div>
          <span class="text-[11px] sm:text-xs font-medium text-gray-700 text-center leading-tight">{{ menu.label }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Owner & Superadmin Analytics Bento Grid -->
    <div v-if="!auth.isKasir && monthlyData.length" class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Omset Bulanan -->
      <div class="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 class="text-sm font-semibold text-gray-900">Omset Bulanan {{ currentYear }}</h2>
              <p class="text-[11px] text-gray-500">Tap batang bulan untuk sinkron ke ringkasan</p>
            </div>
            <span v-if="peakMonthItem" class="text-[11px] font-medium px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 tabular-nums">
              Tertinggi: {{ peakMonthItem.name }} ({{ formatRupiahShort(peakMonthItem.total_revenue) }})
            </span>
          </div>

          <!-- Active Month Insight Strip -->
          <div v-if="selectedMonthItem" class="mb-4 rounded-xl bg-gray-50 border border-gray-100 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-gray-900">{{ fullMonths[ringkasanMonth - 1] }} {{ currentYear }}</span>
              <span class="text-[11px] text-gray-500 tabular-nums">· {{ selectedMonthItem.total_sales }} trx</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs sm:text-sm font-bold text-primary-700 tabular-nums">{{ formatRupiah(selectedMonthItem.total_revenue) }}</span>
              <span
                v-if="monthGrowthPercent !== null"
                class="text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums"
                :class="monthGrowthPercent >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'"
              >
                {{ monthGrowthPercent >= 0 ? '+' : '' }}{{ monthGrowthPercent.toFixed(1) }}% MoM
              </span>
            </div>
          </div>

          <!-- Bar Chart -->
          <div class="relative pt-2 pb-1">
            <div class="pointer-events-none absolute inset-x-0 top-2 bottom-7 flex flex-col justify-between">
              <div class="border-b border-dashed border-gray-100" />
              <div class="border-b border-dashed border-gray-100" />
              <div class="border-b border-gray-200/80" />
            </div>
            <div class="relative flex items-end gap-1 sm:gap-1.5 h-40">
              <button
                v-for="item in monthlyData"
                :key="item.month"
                type="button"
                @click="ringkasanMonth = item.month"
                class="flex-1 h-full flex flex-col items-center justify-end gap-1 group focus:outline-none"
              >
                <div class="w-full flex-1 flex items-end justify-center px-0.5">
                  <div
                    class="w-full rounded-t-md transition-all duration-300"
                    :class="item.month === ringkasanMonth
                      ? 'bg-gradient-to-t from-primary-700 to-primary-500 ring-2 ring-primary-200'
                      : item.total_revenue > 0
                        ? 'bg-gradient-to-t from-primary-400 to-primary-300 group-hover:from-primary-600 group-hover:to-primary-400'
                        : 'bg-gray-100'"
                    :style="{ height: getBarHeight(item.total_revenue) + '%' }"
                  />
                </div>
                <span
                  class="text-[10px] leading-none pt-1"
                  :class="item.month === ringkasanMonth ? 'font-bold text-primary-700' : 'text-gray-500'"
                >
                  {{ item.name }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <!-- Yearly Summary Strip -->
        <div class="mt-4 pt-3.5 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div class="rounded-xl bg-gray-50 p-2.5">
            <p class="text-[11px] text-gray-500">Omset {{ currentYear }}</p>
            <p class="text-xs sm:text-sm font-bold text-primary-700 mt-0.5 tabular-nums">{{ formatRupiah(yearlyTotal) }}</p>
          </div>
          <div class="rounded-xl bg-gray-50 p-2.5">
            <p class="text-[11px] text-gray-500">Biaya Cash</p>
            <p class="text-xs sm:text-sm font-semibold text-rose-600 mt-0.5 tabular-nums">{{ formatRupiah(yearlyExpenditureCash) }}</p>
          </div>
          <div class="rounded-xl bg-gray-50 p-2.5">
            <p class="text-[11px] text-gray-500">Biaya Cashless</p>
            <p class="text-xs sm:text-sm font-semibold text-rose-600 mt-0.5 tabular-nums">{{ formatRupiah(yearlyExpenditureCashless) }}</p>
          </div>
          <div class="rounded-xl bg-emerald-50/70 border border-emerald-100 p-2.5">
            <p class="text-[11px] text-emerald-700">Bersih {{ currentYear }}</p>
            <p class="text-xs sm:text-sm font-bold text-emerald-700 mt-0.5 tabular-nums">{{ formatRupiah(yearlyNet) }}</p>
          </div>
        </div>
      </div>

      <!-- Ringkasan Bulan -->
      <div class="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 class="text-sm font-semibold text-gray-900">Ringkasan Bulan</h2>
              <p class="text-[11px] text-gray-500">Pendapatan vs Pengeluaran</p>
            </div>
            <select
              v-model="ringkasanMonth"
              class="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 outline-none bg-white"
            >
              <option v-for="(m, i) in fullMonths" :key="i" :value="i + 1">{{ m }}</option>
            </select>
          </div>

          <!-- Net Hero Box inside Ringkasan -->
          <div class="rounded-xl p-3.5 mb-3.5 border" :class="monthNet >= 0 ? 'bg-emerald-50/70 border-emerald-100' : 'bg-rose-50/70 border-rose-100'">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium" :class="monthNet >= 0 ? 'text-emerald-800' : 'text-rose-800'">Pendapatan Bersih</span>
              <span
                class="text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums"
                :class="monthNet >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'"
              >
                Margin {{ monthMarginPercent }}%
              </span>
            </div>
            <p class="text-xl font-bold mt-1 tabular-nums" :class="monthNet >= 0 ? 'text-emerald-900' : 'text-rose-900'">
              {{ formatRupiah(monthNet) }}
            </p>
          </div>

          <div class="space-y-2.5 text-xs sm:text-sm">
            <div class="flex items-center justify-between">
              <span class="text-gray-600">Total Pendapatan</span>
              <span class="font-semibold text-primary-700 tabular-nums">{{ formatRupiah(monthRevenue) }}</span>
            </div>

            <div class="pt-2 border-t border-gray-100 space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="text-gray-600">Total Pengeluaran</span>
                <span class="font-semibold text-rose-600 tabular-nums">{{ formatRupiah(monthExpenditure) }}</span>
              </div>
              <div class="flex items-center justify-between pl-3 text-xs">
                <span class="text-gray-500">Cash</span>
                <span class="font-medium text-rose-500 tabular-nums">{{ formatRupiah(monthExpenditureCash) }}</span>
              </div>
              <div class="flex items-center justify-between pl-3 text-xs">
                <span class="text-gray-500">Cashless</span>
                <span class="font-medium text-rose-500 tabular-nums">{{ formatRupiah(monthExpenditureCashless) }}</span>
              </div>
            </div>

            <!-- Expense Ratio Bar -->
            <div v-if="monthExpenditure > 0" class="pt-1">
              <div class="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden flex">
                <div class="bg-emerald-400" :style="{ width: Math.round((monthExpenditureCash / monthExpenditure) * 100) + '%' }" />
                <div class="bg-blue-400" :style="{ width: Math.round((monthExpenditureCashless / monthExpenditure) * 100) + '%' }" />
              </div>
              <div class="flex justify-between text-[10px] text-gray-400 mt-1 tabular-nums">
                <span>Cash {{ Math.round((monthExpenditureCash / monthExpenditure) * 100) }}%</span>
                <span>Cashless {{ Math.round((monthExpenditureCashless / monthExpenditure) * 100) }}%</span>
              </div>
            </div>
          </div>
        </div>

        <NuxtLink
          to="/reports"
          class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-primary-600 hover:text-primary-700"
        >
          <span>Lihat Detail & Switch Money di Laporan</span>
          <span>→</span>
        </NuxtLink>
      </div>

      <!-- Grafik Harian -->
      <div v-if="dailyData.length" class="lg:col-span-12 bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h2 class="text-sm font-semibold text-gray-900">Grafik Pendapatan Harian</h2>
            <div class="flex items-center gap-2 flex-wrap mt-1 text-[11px] text-gray-500 tabular-nums">
              <span>Rata-rata/hari: <strong class="text-gray-800">{{ formatRupiah(dailyAvgRevenue) }}</strong></span>
              <span v-if="dailyPeakItem && dailyPeakItem.total_revenue > 0">
                · Puncak: <strong class="text-primary-700">Tgl {{ dailyPeakItem.day }} ({{ formatRupiahShort(dailyPeakItem.total_revenue) }})</strong>
              </span>
            </div>
          </div>
          <div class="flex gap-2">
            <select v-model="dailyMonth" @change="fetchDailyRevenue" class="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 outline-none bg-white">
              <option v-for="(m, i) in fullMonths" :key="i" :value="i + 1">{{ m }}</option>
            </select>
            <select v-model="dailyYear" @change="fetchDailyRevenue" class="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 outline-none bg-white">
              <option v-for="y in yearList" :key="y" :value="y">{{ y }}</option>
            </select>
          </div>
        </div>

        <!-- Selected Day Detail Strip -->
        <div v-if="selectedDailyItem" class="mb-3 rounded-xl bg-gray-50 border border-gray-100 px-3.5 py-2 flex items-center justify-between text-xs">
          <div class="flex items-center gap-2">
            <span class="font-semibold text-gray-900">{{ selectedDailyItem.day }} {{ fullMonths[dailyMonth - 1] }} {{ dailyYear }}</span>
            <span v-if="selectedDailyItem.date === todayDateStr" class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary-100 text-primary-700">Hari Ini</span>
          </div>
          <div class="flex items-center gap-3 tabular-nums">
            <span class="text-gray-500">{{ selectedDailyItem.total_sales }} trx</span>
            <span class="font-bold text-primary-700">{{ formatRupiah(selectedDailyItem.total_revenue) }}</span>
          </div>
        </div>

        <div class="flex gap-1.5 overflow-x-auto pb-2 pt-1" style="height: 140px;">
          <button
            v-for="item in dailyData"
            :key="item.date"
            type="button"
            @click="selectedDailyDate = item.date"
            class="flex-shrink-0 w-9 sm:w-10 h-full flex flex-col items-center justify-end gap-1 group focus:outline-none"
          >
            <div class="w-full flex-1 flex items-end justify-center px-0.5">
              <div
                class="w-full rounded-t-md transition-all duration-300"
                :class="item.date === selectedDailyDate
                  ? 'bg-gradient-to-t from-primary-700 to-primary-500 ring-2 ring-primary-200'
                  : item.total_revenue > 0
                    ? 'bg-gradient-to-t from-primary-400 to-primary-300 group-hover:from-primary-600 group-hover:to-primary-400'
                    : 'bg-gray-100'"
                :style="{ height: getDailyBarHeight(item.total_revenue) + '%' }"
              />
            </div>
            <span
              class="text-[10px] leading-none pt-1 tabular-nums"
              :class="item.date === selectedDailyDate ? 'font-bold text-primary-700' : item.date === todayDateStr ? 'font-semibold text-primary-600' : 'text-gray-400'"
            >
              {{ item.day }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- Alert Bahan Hampir Habis -->
    <div v-if="lowStockMaterials.length > 0" class="rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50/90 via-rose-50/40 to-white dark:from-rose-950/40 dark:via-slate-900 dark:to-slate-900 p-4">
      <div class="flex items-center justify-between gap-2 mb-3">
        <div class="flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </span>
          <div>
            <h2 class="text-sm font-semibold text-gray-900">Bahan Hampir Habis</h2>
            <p class="text-[11px] text-rose-700">{{ lowStockMaterials.length }} item perlu segera restok hari ini</p>
          </div>
        </div>
        <NuxtLink
          to="/raw-material-stocks"
          class="text-xs font-semibold text-rose-700 bg-rose-100 hover:bg-rose-200/70 px-3 py-1.5 rounded-lg transition-colors shrink-0"
        >
          Input Stok →
        </NuxtLink>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <NuxtLink
          v-for="material in lowStockMaterials"
          :key="material.id"
          to="/raw-material-stocks"
          class="bg-white rounded-xl border border-rose-100 p-3 hover:border-rose-300 transition-colors"
        >
          <div class="flex items-start justify-between gap-2 mb-1.5">
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-semibold text-gray-900 truncate">{{ material.name }}</p>
              <p v-if="material.branch" class="text-[11px] text-gray-500 truncate">{{ material.branch.name }}</p>
            </div>
            <span class="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full shrink-0 tabular-nums">
              {{ material.stock }} / {{ material.min_stock }} {{ material.unit }}
            </span>
          </div>
          <div class="h-1.5 w-full rounded-full bg-rose-100 overflow-hidden">
            <div
              class="h-full rounded-full bg-rose-500 transition-all"
              :style="{ width: Math.min(100, Math.round((material.stock / Math.max(material.min_stock, 1)) * 100)) + '%' }"
            />
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'

const KASIR_BONUS_TARGET = 400000

const auth = useAuthStore()

const selectedBranch = ref('')
const initialLoading = ref(true)
const summary = reactive({ today_sales: 0, today_revenue: 0, today_cash: 0, today_qris: 0 })

interface LowStockMaterial {
  id: number
  name: string
  stock: number
  unit: string
  min_stock: number
  branch?: { id: number; name: string }
}

interface MonthlyItem {
  month: number
  name: string
  total_sales: number
  total_revenue: number
  total_expenditure_cash?: number
  total_expenditure_cashless?: number
  total_expenditure?: number
}

interface DailyItem {
  date: string
  day: number
  total_sales: number
  total_revenue: number
}

const lowStockMaterials = ref<LowStockMaterial[]>([])
const monthlyData = ref<MonthlyItem[]>([])
const currentYear = new Date().getFullYear()
const yearlyExpenditure = ref(0)
const yearlyExpenditureCash = ref(0)
const yearlyExpenditureCashless = ref(0)
const yearlyNet = ref(0)

const fullMonths = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const yearList = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i)
const ringkasanMonth = ref(new Date().getMonth() + 1)

const dailyData = ref<DailyItem[]>([])
const dailyMonth = ref(new Date().getMonth() + 1)
const dailyYear = ref(new Date().getFullYear())
const todayDateStr = format(new Date(), 'yyyy-MM-dd')
const selectedDailyDate = ref(todayDateStr)

const todayFormatted = computed(() => format(new Date(), 'EEEE, d MMMM yyyy', { locale: idLocale }))

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return 'Selamat Pagi'
  if (hour < 15) return 'Selamat Siang'
  if (hour < 18) return 'Selamat Sore'
  return 'Selamat Malam'
})

const averageOrderValue = computed(() => {
  if (!summary.today_sales) return 0
  return Math.round(summary.today_revenue / summary.today_sales)
})

const cashShare = computed(() => {
  const total = summary.today_cash + summary.today_qris
  if (total <= 0) return 0
  return Math.round((summary.today_cash / total) * 100)
})

const qrisShare = computed(() => {
  const total = summary.today_cash + summary.today_qris
  if (total <= 0) return 0
  return 100 - cashShare.value
})

const kasirBonusReached = computed(() => summary.today_revenue >= KASIR_BONUS_TARGET)
const kasirBonusPercent = computed(() => Math.min(100, Math.round((summary.today_revenue / KASIR_BONUS_TARGET) * 100)))

const yearlyTotal = computed(() => monthlyData.value.reduce((sum, m) => sum + (m.total_revenue || 0), 0))
const maxRevenue = computed(() => Math.max(...monthlyData.value.map(m => m.total_revenue), 1))

const selectedMonthItem = computed(() => monthlyData.value.find(m => m.month === ringkasanMonth.value) || null)
const peakMonthItem = computed(() => {
  const active = monthlyData.value.filter(m => m.total_revenue > 0)
  if (!active.length) return null
  return active.reduce((best, curr) => (curr.total_revenue > best.total_revenue ? curr : best))
})

const monthGrowthPercent = computed<number | null>(() => {
  if (ringkasanMonth.value <= 1) return null
  const current = selectedMonthItem.value?.total_revenue ?? 0
  const prev = monthlyData.value.find(m => m.month === ringkasanMonth.value - 1)?.total_revenue ?? 0
  if (prev <= 0) return null
  return ((current - prev) / prev) * 100
})

const monthRevenue = computed(() => selectedMonthItem.value?.total_revenue || 0)
const monthExpenditure = computed(() => selectedMonthItem.value?.total_expenditure || 0)
const monthExpenditureCash = computed(() => selectedMonthItem.value?.total_expenditure_cash || 0)
const monthExpenditureCashless = computed(() => selectedMonthItem.value?.total_expenditure_cashless || 0)
const monthNet = computed(() => monthRevenue.value - monthExpenditure.value)
const monthMarginPercent = computed(() => {
  if (monthRevenue.value <= 0) return 0
  return Math.round((monthNet.value / monthRevenue.value) * 100)
})

const dailyMaxRevenue = computed(() => Math.max(...dailyData.value.map(d => d.total_revenue), 1))
const dailyAvgRevenue = computed(() => {
  const active = dailyData.value.filter(d => d.total_revenue > 0)
  if (!active.length) return 0
  return Math.round(active.reduce((sum, d) => sum + d.total_revenue, 0) / active.length)
})
const dailyPeakItem = computed(() => {
  if (!dailyData.value.length) return null
  return dailyData.value.reduce((best, curr) => (curr.total_revenue > best.total_revenue ? curr : best))
})
const selectedDailyItem = computed(() => {
  return dailyData.value.find(d => d.date === selectedDailyDate.value)
    || dailyPeakItem.value
    || dailyData.value[dailyData.value.length - 1]
    || null
})

function getBarHeight(revenue: number) {
  if (revenue === 0) return 4
  return Math.max(6, Math.round((revenue / maxRevenue.value) * 100))
}

function getDailyBarHeight(revenue: number) {
  if (revenue === 0) return 4
  return Math.max(6, Math.round((revenue / dailyMaxRevenue.value) * 100))
}

function formatRupiahShort(value: number) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}jt`
  if (value >= 1000) return `${(value / 1000).toFixed(0)}rb`
  return `${value}`
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)
}

const CategoryIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z' })
    ])
  }
})

const EmployeeIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z' })
    ])
  }
})

const BoxIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' })
    ])
  }
})

const TagIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z' })
    ])
  }
})

const MoneyIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' })
    ])
  }
})

const StockIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' })
    ])
  }
})

const SwapIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5' })
    ])
  }
})

const BuildingIcon = defineComponent({
  setup() {
    return () => h('svg', { fill: 'none', stroke: 'currentColor', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' })
    ])
  }
})

interface QuickMenuItem {
  label: string
  to: string
  bgClass: string
  iconClass: string
  icon: any
  badge?: number
}

const menus = computed<QuickMenuItem[]>(() => {
  const items: QuickMenuItem[] = [
    {
      label: 'Kategori',
      to: '/categories',
      bgClass: 'bg-purple-50',
      iconClass: 'text-purple-600',
      icon: CategoryIcon
    },
    {
      label: 'Bahan Baku',
      to: '/raw-materials',
      bgClass: 'bg-orange-50',
      iconClass: 'text-orange-600',
      icon: BoxIcon
    },
    {
      label: 'Input Stok',
      to: '/raw-material-stocks',
      bgClass: 'bg-teal-50',
      iconClass: 'text-teal-600',
      icon: StockIcon,
      badge: lowStockMaterials.value.length > 0 ? lowStockMaterials.value.length : undefined
    }
  ]

  if (auth.isSuperAdmin) {
    items.push(
      {
        label: 'Cabang',
        to: '/branches',
        bgClass: 'bg-blue-50',
        iconClass: 'text-blue-600',
        icon: BuildingIcon
      },
      {
        label: 'Karyawan',
        to: '/employees',
        bgClass: 'bg-amber-50',
        iconClass: 'text-amber-600',
        icon: EmployeeIcon
      }
    )
  }

  if (auth.isSuperAdmin || auth.isOwner) {
    items.push(
      {
        label: 'Kat. Biaya',
        to: '/expenditure-categories',
        bgClass: 'bg-rose-50',
        iconClass: 'text-rose-600',
        icon: TagIcon
      },
      {
        label: 'Pengeluaran',
        to: '/expenditures',
        bgClass: 'bg-red-50',
        iconClass: 'text-red-600',
        icon: MoneyIcon
      },
      {
        label: 'Tukar Uang',
        to: '/switch-money',
        bgClass: 'bg-cyan-50',
        iconClass: 'text-cyan-600',
        icon: SwapIcon
      }
    )
  }

  return items
})

const effectiveBranch = computed(() => {
  if (auth.isKasir) return auth.selectedBranch?.id || null
  return selectedBranch.value ? Number(selectedBranch.value) : null
})

async function fetchSummary() {
  try {
    const { get } = useApi()
    const params: Record<string, any> = {}
    if (effectiveBranch.value) params.branch_id = effectiveBranch.value
    const data: any = await get('/dashboard/summary', params)
    Object.assign(summary, data)
  } catch {}
}

async function fetchLowStock() {
  try {
    const { get } = useApi()
    const params: Record<string, any> = {}
    if (effectiveBranch.value) params.branch_id = effectiveBranch.value
    const data: any = await get('/dashboard/low-stock', params)
    lowStockMaterials.value = data.data || data
  } catch {}
}

async function fetchMonthlyRevenue() {
  try {
    const { get } = useApi()
    const params: Record<string, any> = { year: currentYear }
    if (effectiveBranch.value) params.branch_id = effectiveBranch.value
    const data: any = await get('/dashboard/monthly-revenue', params)
    monthlyData.value = data.data || []
    yearlyExpenditure.value = data.total_expenditure || 0
    yearlyExpenditureCash.value = data.total_expenditure_cash || 0
    yearlyExpenditureCashless.value = data.total_expenditure_cashless || 0
    yearlyNet.value = data.total_net || 0
  } catch {}
}

async function fetchDailyRevenue() {
  try {
    const { get } = useApi()
    const params: Record<string, any> = { month: dailyMonth.value, year: dailyYear.value }
    if (effectiveBranch.value) params.branch_id = effectiveBranch.value
    const data: any = await get('/dashboard/daily-revenue', params)
    dailyData.value = data.data || data
    if (!dailyData.value.some(d => d.date === selectedDailyDate.value)) {
      selectedDailyDate.value = dailyData.value.find(d => d.date === todayDateStr)?.date
        || dailyData.value[dailyData.value.length - 1]?.date
        || ''
    }
  } catch {}
}

async function refreshData() {
  const tasks = [fetchSummary(), fetchLowStock()]
  if (!auth.isKasir) {
    tasks.push(fetchMonthlyRevenue(), fetchDailyRevenue())
  }
  try {
    await Promise.all(tasks)
  } finally {
    initialLoading.value = false
  }
}

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(refreshData)
const { registerRefresh } = useAppRefresh()

onMounted(async () => {
  registerRefresh(refreshData)
  await refreshData()
})
</script>

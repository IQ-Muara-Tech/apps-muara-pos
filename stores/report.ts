import { defineStore } from 'pinia'
import type { Sale } from '~/types'

export interface ReportSummary {
  total_sales: number
  total_revenue: number
  revenue_cash: number
  revenue_qris: number
  total_expenditure: number
  expenditure_cash: number
  expenditure_cashless: number
  net_cash_before_switch: number
  net_cashless_before_switch: number
  net_cash: number
  net_cashless: number
  net_income: number
}

export interface ReportSwitchSummary {
  to_cashless: number
  to_cash: number
  net_cash: number
  net_cashless: number
}

export interface SalesReportResponse {
  summary: ReportSummary
  switch_summary: ReportSwitchSummary
  sales: Sale[]
}

export const useReportStore = defineStore('report', {
  state: () => ({
    reportData: null as SalesReportResponse | null,
    loading: false
  }),
  actions: {
    async fetchSales(params: {
      date_from?: string
      date_to?: string
      month?: number
      year?: number
      branch_id?: number | string
      payment_type_id?: number | string
    }) {
      this.loading = true
      try {
        const { get } = useApi()
        const data: any = await get('/reports/sales', params)
        this.reportData = data.data || data
      } finally {
        this.loading = false
      }
    }
  }
})

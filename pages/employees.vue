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
          <h2 class="text-lg font-bold text-gray-900">Karyawan</h2>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 tabular-nums">
            {{ filtered.length }} orang
          </span>
        </div>
        <p class="text-xs text-gray-500 mt-0.5">Kelola akun staf, role, dan penempatan cabang</p>
      </div>
      <button
        @click="openCreate"
        class="inline-flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold hover:bg-primary-700 shadow-sm shadow-primary-600/20 active:scale-95 transition-all"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        <span>Tambah Karyawan</span>
      </button>
    </div>

    <!-- Filter & Search Card -->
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
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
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
            placeholder="Cari nama, username, atau jabatan..."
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

      <!-- Role Filter Chips -->
      <div v-if="roles.length > 0" class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <button
          type="button"
          @click="filterRoleId = ''"
          class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
          :class="filterRoleId === '' ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          Semua Role ({{ employees.length }})
        </button>
        <button
          v-for="r in roles"
          :key="r.id"
          type="button"
          @click="filterRoleId = String(r.id)"
          class="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
          :class="filterRoleId === String(r.id) ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
        >
          {{ r.name }}
        </button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <div v-if="filtered.length === 0" class="bg-white rounded-2xl border border-gray-200 py-14 px-4 text-center">
        <EmptyState :message="employees.length === 0 ? 'Belum ada data karyawan' : 'Karyawan tidak ditemukan'" />
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div
          v-for="emp in filtered"
          :key="emp.id"
          @click="openEdit(emp)"
          class="bg-white rounded-2xl border border-gray-200 p-4 hover:border-primary-300 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between gap-3"
        >
          <div>
            <div class="flex items-start gap-3">
              <div class="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 font-bold text-base flex items-center justify-center shrink-0">
                {{ emp.name?.trim().charAt(0).toUpperCase() || 'K' }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-2">
                  <p class="font-bold text-gray-900 text-sm sm:text-base truncate">{{ emp.name }}</p>
                  <span
                    class="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                    :class="roleBadgeClass(emp.user?.role_id)"
                  >
                    {{ emp.user?.role?.name || emp.position || '-' }}
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5 truncate">@{{ emp.user?.username || '-' }}<span v-if="emp.position"> · {{ emp.position }}</span></p>
                <p v-if="emp.phone" class="text-[11px] text-gray-400 mt-0.5 tabular-nums">{{ emp.phone }}</p>
              </div>
            </div>

            <div v-if="emp.branches?.length" class="flex flex-wrap gap-1.5 mt-3">
              <span v-for="b in emp.branches" :key="b.id" class="text-[11px] bg-primary-50 text-primary-700 font-medium px-2 py-0.5 rounded-full">
                {{ b.name }}
              </span>
            </div>
          </div>

          <div class="pt-2.5 border-t border-gray-100 flex justify-end">
            <button
              type="button"
              @click.stop="openEdit(emp)"
              class="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700 transition-colors"
            >
              Edit Karyawan
            </button>
          </div>
        </div>
      </div>
    </template>

    <FormModal :show="modalShow" :title="editing ? 'Edit Karyawan' : 'Tambah Karyawan'" @close="closeModal">
      <form @submit.prevent="save" class="space-y-3.5">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Nama</label>
            <input v-model="form.name" type="text" required placeholder="Nama karyawan" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">No. Telepon</label>
            <input v-model="form.phone" type="text" placeholder="081234567890" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Jabatan</label>
            <input v-model="form.position" type="text" placeholder="Contoh: Kasir, Manager" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Role</label>
            <select v-model="form.role_id" required class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
              <option value="" disabled>Pilih role</option>
              <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.name }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Username</label>
            <input v-model="form.username" type="text" required placeholder="username" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-700 mb-1">Password <span class="text-gray-400 font-normal">{{ editing ? '(opsional)' : '' }}</span></label>
            <input v-model="form.password" type="password" :required="!editing" placeholder="••••••" class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-700 mb-1.5">Penempatan Cabang</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto bg-gray-50 border border-gray-100 rounded-xl p-3">
            <label v-for="branch in branches" :key="branch.id" class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" :value="branch.id" v-model="form.branch_ids" class="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500" />
              <span class="text-xs sm:text-sm text-gray-700 truncate">{{ branch.name }}</span>
            </label>
          </div>
        </div>
        <div class="flex gap-3 pt-2">
          <button type="button" @click="closeModal" class="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Batal</button>
          <button type="submit" :disabled="saving" class="flex-1 bg-primary-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 active:scale-95 transition-all">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </FormModal>
  </div>
</template>

<script setup lang="ts">
import type { Employee, Branch } from '~/types'

const employeeStore = useEmployeeStore()
const auth = useAuthStore()
const { employees, loading } = storeToRefs(employeeStore)

const search = ref('')
const selectedBranch = ref('')
const filterRoleId = ref('')
const modalShow = ref(false)
const editing = ref<Employee | null>(null)
const saving = ref(false)
const branches = ref<Branch[]>([])
const roles = ref<{ id: number; name: string }[]>([])
const form = ref({
  name: '', phone: '', position: '', role_id: '', username: '', password: '', branch_ids: [] as number[]
})

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return employees.value.filter((e) => {
    if (filterRoleId.value && e.user?.role_id !== Number(filterRoleId.value)) return false
    if (!q) return true
    return e.name.toLowerCase().includes(q)
      || (e.user?.username || '').toLowerCase().includes(q)
      || (e.position || '').toLowerCase().includes(q)
  })
})

function roleBadgeClass(roleId?: number) {
  if (roleId === 1) return 'bg-purple-100 text-purple-700'
  if (roleId === 2) return 'bg-primary-100 text-primary-700'
  return 'bg-amber-100 text-amber-700'
}

async function loadBranches() {
  const { get } = useApi()
  const data: any = await get('/branches')
  branches.value = data.data || data
}

async function loadRoles() {
  const { get } = useApi()
  const data: any = await get('/roles')
  roles.value = data.data || data
}

function loadData() {
  const branchId = auth.isKasir ? auth.selectedBranch?.id : (selectedBranch.value ? Number(selectedBranch.value) : undefined)
  employeeStore.fetchAll(branchId)
}

onMounted(async () => {
  if (!auth.isSuperAdmin) {
    navigateTo('/')
    return
  }
  const { registerRefresh } = useAppRefresh()
  registerRefresh(loadData)
  await Promise.all([employeeStore.fetchAll(), loadRoles(), loadBranches()])
})

const { pulling, pullDistance, threshold, onTouchStart, onTouchMove, onTouchEnd } = usePullToRefresh(loadData)

function openCreate() {
  editing.value = null
  form.value = { name: '', phone: '', position: '', role_id: '', username: '', password: '', branch_ids: [] }
  modalShow.value = true
}

function openEdit(emp: Employee) {
  editing.value = emp
  form.value = {
    name: emp.name, phone: emp.phone || '', position: emp.position || '',
    role_id: String(emp.user?.role_id || ''), username: emp.user?.username || '',
    password: '', branch_ids: emp.branches?.map(b => b.id) || []
  }
  modalShow.value = true
}

function closeModal() {
  modalShow.value = false
  editing.value = null
}

async function save() {
  saving.value = true
  try {
    const payload: any = { ...form.value, role_id: Number(form.value.role_id) }
    if (editing.value) {
      if (!payload.password) delete payload.password
      await employeeStore.update(editing.value.id, payload)
    } else {
      await employeeStore.create(payload)
    }
    closeModal()
  } catch (e: any) {
    alert(e?.data?.message || e?.message || 'Gagal menyimpan data')
  } finally { saving.value = false }
}
</script>

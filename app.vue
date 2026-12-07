<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const auth = useAuthStore()
const { initTheme } = useTheme()

onMounted(async () => {
  initTheme()
  auth.hydrate()
  if (auth.token) {
    await auth.fetchUser()
  }
  auth.ready = true
})
</script>

<script lang="ts" setup>
import { onMounted } from 'vue'
import { useOrderStore } from '@/entities/order/model/store'
import Map from '@/widgets/Map.vue'
import Orders from '@/widgets/Orders.vue'

const store = useOrderStore()

onMounted(() => {
  store.fetchOrders()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <header class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Управление логистикой</h1>
      <p class="text-gray-500">Мониторинг маршрутов и заказов</p>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-140px)]">
      <Orders />

      <Map />
    </div>
  </div>
</template>

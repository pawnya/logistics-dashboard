<script setup lang="ts">
import { ref } from 'vue'
import { useOrderStore } from '@/entities/order/model/store'
import { storeToRefs } from 'pinia'
import OrderEditModal from './OrderEditModal.vue'
import { toast } from 'vue3-toastify'
import type { Order } from '@/shared/types'

const store = useOrderStore()
const { filteredOrders, selectedOrderIds, loading } = storeToRefs(store)
const { toggleOrderSelection, updateOrder } = store

const isModalOpen = ref(false)
const editingOrder = ref<Order | null>(null)

const openEditModal = (order: Order) => {
  editingOrder.value = order
  isModalOpen.value = true
}

const handleSave = (updatedOrder: Order) => {
  updateOrder(updatedOrder)
  isModalOpen.value = false
  toast.success(`Заказ #${updatedOrder.id} успешно обновлен`, {
    position: toast.POSITION.BOTTOM_RIGHT,
  })
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Новый':
      return 'bg-blue-100 text-blue-800'
    case 'В пути':
      return 'bg-yellow-100 text-yellow-800'
    case 'Доставлен':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
</script>

<template>
  <div v-if="loading" class="flex flex-col justify-center items-center py-2">
    <div class="flex flex-row items-center">
      <div
        v-for="n in 3"
        :key="n"
        class="w-3 h-3 bg-blue-600 rounded-full animate-bounce"
        :style="`animation-delay: ${(n - 1) * 0.1}s`"
      ></div>
    </div>
    <span class="ml-3 text-gray-600">Загрузка...</span>
  </div>
  <div v-else class="bg-white rounded-lg border border-gray-200 overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="text-xs text-gray-700 uppercase bg-gray-50 border-b">
          <tr>
            <th class="px-6 py-3 w-4"></th>
            <th class="px-6 py-3">ID</th>
            <th class="px-6 py-3">Маршрут</th>
            <th class="px-6 py-3">Статус</th>
            <th class="px-6 py-3">Дата</th>
            <th class="px-6 py-3">Вес</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="order in filteredOrders"
            :key="order.id"
            class="border-b hover:bg-gray-50 transition-colors cursor-pointer"
            :class="{ 'bg-blue-50 hover:bg-blue-100': selectedOrderIds.includes(order.id) }"
            @click="openEditModal(order)"
          >
            <td class="px-6 py-4" @click.stop>
              <input
                type="checkbox"
                :checked="selectedOrderIds.includes(order.id)"
                :disabled="!selectedOrderIds.includes(order.id) && selectedOrderIds.length >= 2"
                @change="toggleOrderSelection(order.id)"
                class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              />
            </td>
            <td class="px-6 py-4 font-medium text-gray-900">
              <div class="flex items-center gap-2">#{{ order.id }}</div>
            </td>
            <td class="px-6 py-4">
              <div class="flex flex-col gap-1">
                <div class="flex items-center gap-1 text-gray-600">
                  <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                  {{ order.sender_city }}
                </div>
                <div class="flex items-center gap-1 text-gray-600">
                  <span class="w-2 h-2 rounded-full bg-red-500"></span>
                  {{ order.receiver_city }}
                </div>
              </div>
            </td>
            <td class="px-6 py-4">
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-medium"
                :class="getStatusColor(order.status)"
              >
                {{ order.status }}
              </span>
            </td>
            <td class="px-6 py-4 text-gray-500">
              <div class="flex items-center gap-2">
                {{ order.date }}
              </div>
            </td>
            <td class="px-6 py-4 text-gray-500">
              <div class="flex items-center gap-2">{{ order.weight }} кг</div>
            </td>
          </tr>
          <tr v-if="filteredOrders.length === 0">
            <td colspan="6" class="px-6 py-8 text-center text-gray-500">Заказы не найдены</td>
          </tr>
        </tbody>
      </table>
    </div>

    <OrderEditModal
      v-if="isModalOpen"
      :order="editingOrder"
      @close="isModalOpen = false"
      @save="handleSave"
    />
  </div>
</template>

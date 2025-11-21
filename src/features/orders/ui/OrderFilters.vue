<script setup lang="ts">
import { useOrderStore } from '@/entities/order/model/store'
import { storeToRefs } from 'pinia'

const store = useOrderStore()
const { filters } = storeToRefs(store)

const onChangeDate = (type: string, $event: Event) => {
  filters.value[type] = $event.target.value
}
</script>

<template>
  <div
    class="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white rounded-lg border border-gray-200 mb-4"
  >
    <div class="flex flex-col gap-1">
      <label class="text-xs font-medium text-gray-500">Город</label>
      <input
        v-model="filters.city"
        type="text"
        placeholder="Москва..."
        class="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-xs font-medium text-gray-500">Статус</label>
      <select
        v-model="filters.status"
        class="border rounded px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
      >
        <option value="">Все статусы</option>
        <option value="Новый">Новый</option>
        <option value="В пути">В пути</option>
        <option value="Доставлен">Доставлен</option>
      </select>
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-xs font-medium text-gray-500">Дата от</label>
      <input
        :value="filters.dateFrom"
        type="date"
        class="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        @change="onChangeDate('dateFrom', $event)"
      />
    </div>

    <div class="flex flex-col gap-1">
      <label class="text-xs font-medium text-gray-500">Дата до</label>
      <input
        :value="filters.dateTo"
        type="date"
        class="border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        @change="onChangeDate('dateTo', $event)"
      />
    </div>
  </div>
</template>

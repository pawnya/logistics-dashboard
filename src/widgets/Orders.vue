<script setup lang="ts">
import OrderFilters from '@/features/orders/ui/OrderFilters.vue'
import OrderTable from '@/features/orders/ui/OrderTable.vue'
</script>

<template>
  <div class="flex flex-col gap-4 h-full overflow-hidden">
    <OrderFilters />
    <div class="flex-1 overflow-y-auto">
      <OrderTable />
    </div>
  </div>
</template>

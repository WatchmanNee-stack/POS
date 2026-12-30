<script setup lang="ts">
import { ShoppingBasket } from '@lucide/vue'
import { branding } from '../lib/branding'

withDefaults(defineProps<{ size?: string }>(), { size: 'size-10' })
</script>

<template>
  <img v-if="branding.logo_url" :src="branding.logo_url" alt="" :class="size" class="shrink-0 rounded-lg bg-white object-contain p-0.5" />
  <span v-else :class="size" class="grid shrink-0 place-items-center rounded-lg bg-accent text-[#10231d]">
    <ShoppingBasket class="size-3/5" />
  </span>
</template>

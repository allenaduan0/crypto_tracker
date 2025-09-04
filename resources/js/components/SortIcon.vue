<script>
export default {
  name: 'SortIcon',
  props: {
    direction: {
      type: String,
      default: null,
      validator: value => [null, 'asc', 'desc'].includes(value)
    }
  }
}
</script>

<template>
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    class="h-4 w-4 ml-1" 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor"
    :class="{ 'text-crypto-bitcoin': direction }"
  >
    <path 
      v-if="direction === 'asc'" 
      stroke-linecap="round" 
      stroke-linejoin="round" 
      stroke-width="2" 
      d="M5 15l7-7 7 7" 
    />
    <path 
      v-else-if="direction === 'desc'" 
      stroke-linecap="round" 
      stroke-linejoin="round" 
      stroke-width="2" 
      d="M19 9l-7 7-7-7" 
    />
    <path 
      v-else
      stroke-linecap="round" 
      stroke-linejoin="round" 
      stroke-width="2" 
      d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" 
    />
  </svg>
</template>
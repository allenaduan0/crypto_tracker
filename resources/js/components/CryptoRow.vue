<script>
import { computed } from 'vue'

export default {
  name: 'CryptoRow',
  props: {
    crypto: {
      type: Object,
      required: true
    },
    icon: {
      type: String,
      default: ''
    }
  },
  setup(props) {
    const getChangeClass = (change) => {
      return change >= 0 ? 'text-green-400' : 'text-red-400'
    }

    const formatNumber = (num) => {
      if (num >= 1000) {
        return num.toLocaleString(undefined, { maximumFractionDigits: 2 })
      } else if (num >= 1) {
        return num.toFixed(2)
      } else {
        return num.toFixed(6)
      }
    }

    const formatVolume = (num) => {
      if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B'
      if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M'
      if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K'
      return formatNumber(num)
    }

    const formatMarketCap = (num) => {
      if (num >= 1e12) return '$' + (num / 1e12).toFixed(2) + 'T'
      if (num >= 1e9) return '$' + (num / 1e9).toFixed(2) + 'B'
      if (num >= 1e6) return '$' + (num / 1e6).toFixed(2) + 'M'
      return '$' + formatNumber(num)
    }

    return {
      getChangeClass,
      formatNumber,
      formatVolume,
      formatMarketCap
    }
  }
}
</script>

<template>
  <tr :class="['hover:bg-gray-750 transition-colors duration-200', crypto.priceChangeClass]">
    <td class="px-6 py-4 whitespace-nowrap">
      <div class="flex items-center">
        <img v-if="icon" :src="icon" :alt="crypto.symbol" class="coin-logo mr-3">
        <div v-else class="flex-shrink-0 h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center mr-3">
          <span class="text-xs font-semibold">{{ crypto.symbol.slice(0, 3) }}</span>
        </div>
        <div>
          <div class="text-sm font-medium">{{ crypto.symbol }}</div>
          <div class="text-xs text-gray-400">{{ formatMarketCap(crypto.volume24h * crypto.price) }}</div>
        </div>
      </div>
    </td>
    <td class="px-6 py-4 whitespace-nowrap text-right">
      <div class="text-sm font-medium">${{ formatNumber(crypto.price) }}</div>
    </td>
    <td class="px-6 py-4 whitespace-nowrap text-right">
      <div class="text-sm font-medium" :class="getChangeClass(crypto.change24h)">
        {{ crypto.change24h > 0 ? '+' : '' }}{{ crypto.change24h.toFixed(2) }}%
      </div>
    </td>
    <td class="px-6 py-4 whitespace-nowrap text-right">
      <div class="text-sm text-gray-300">
        ${{ formatVolume(crypto.volume24h) }}
      </div>
    </td>
    <td class="px-6 py-4 whitespace-nowrap text-right">
      <div class="inline-block h-6 w-16 bg-gray-700 rounded overflow-hidden">
        <div 
          :class="['h-full', crypto.change24h >= 0 ? 'bg-green-500' : 'bg-red-500']" 
          :style="{ width: Math.min(Math.abs(crypto.change24h) * 2, 100) + '%' }"
        ></div>
      </div>
    </td>
  </tr>
</template>
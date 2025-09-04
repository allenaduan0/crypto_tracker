<script>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import CryptoRow from './components/CryptoRow.vue'
import SortIcon from './components/SortIcon.vue'
import WebSocketService from './services/WebSocketService'
import CryptoDataService from './services/CryptoDataService'

export default {
  name: 'App',
  components: {
    CryptoRow,
    SortIcon
  },
  setup() {
    const cryptos = ref([])
    const cryptoIcons = ref({})
    const loading = ref(true)
    const searchQuery = ref('')
    const sortField = ref('volume24h')
    const sortDirection = ref('desc')
    const lastUpdated = ref('')

    // Fetch initial data
    const loadData = async () => {
      try {
        loading.value = true
        const [cryptoData, icons] = await Promise.all([
          CryptoDataService.getTopCryptos(100),
          CryptoDataService.getCryptoIcons(100)
        ])
        
        cryptos.value = cryptoData
        cryptoIcons.value = icons
        lastUpdated.value = new Date().toLocaleTimeString()
        
        // Subscribe to WebSocket updates for each crypto
        cryptos.value.forEach(crypto => {
          const symbol = `${crypto.symbol}USDT`
          WebSocketService.subscribe(symbol, (tickerData) => {
            updateCryptoData(tickerData)
          })
        })
      } catch (error) {
        console.error('Failed to load crypto data:', error)
      } finally {
        loading.value = false
      }
    }

    // Update crypto data from WebSocket
    const updateCryptoData = (tickerData) => {
      const symbol = tickerData.s.replace('USDT', '')
      const index = cryptos.value.findIndex(c => c.symbol === symbol)
      
      if (index !== -1) {
        const oldPrice = cryptos.value[index].price
        const newPrice = parseFloat(tickerData.c)
        
        // Add animation class if price changed significantly
        if (Math.abs(newPrice - oldPrice) / oldPrice > 0.0001) {
          cryptos.value[index].price = newPrice
          cryptos.value[index].change24h = parseFloat(tickerData.P)
          cryptos.value[index].volume24h = parseFloat(tickerData.v)
          cryptos.value[index].priceChangeClass = newPrice > oldPrice ? 'price-up' : 'price-down'
          
          // Remove animation class after animation completes
          setTimeout(() => {
            cryptos.value[index].priceChangeClass = ''
          }, 500)
        }
        
        lastUpdated.value = new Date().toLocaleTimeString()
      }
    }

    // Filter and sort cryptos
    const filteredCryptos = computed(() => {
      let filtered = cryptos.value
      
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(crypto => 
          crypto.symbol.toLowerCase().includes(query) || 
          crypto.name.toLowerCase().includes(query)
        )
      }
      
      // Sort the data
      if (sortField.value) {
        filtered = [...filtered].sort((a, b) => {
          let modifier = 1
          if (sortDirection.value === 'desc') modifier = -1
          
          if (a[sortField.value] < b[sortField.value]) return -1 * modifier
          if (a[sortField.value] > b[sortField.value]) return 1 * modifier
          return 0
        })
      }
      
      return filtered
    })

    // Sort handler
    const sortBy = (field) => {
      if (sortField.value === field) {
        sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
      } else {
        sortField.value = field
        sortDirection.value = 'desc'
      }
    }

    // Format numbers
    const formatNumber = (num) => {
      if (num >= 1000) {
        return num.toLocaleString(undefined, { maximumFractionDigits: 2 })
      } else if (num >= 1) {
        return num.toFixed(2)
      } else {
        return num.toFixed(6)
      }
    }

    // Format volume
    const formatVolume = (num) => {
      if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B'
      if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M'
      if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K'
      return formatNumber(num)
    }

    onMounted(() => {
      loadData()
    })

    onUnmounted(() => {
      WebSocketService.disconnect()
    })

    return {
      cryptos,
      cryptoIcons,
      loading,
      searchQuery,
      sortField,
      sortDirection,
      lastUpdated,
      filteredCryptos,
      sortBy,
      formatNumber,
      formatVolume
    }
  }
}
</script>
<template>
  <div id="app" class="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white">
    <div class="container mx-auto px-4 py-8">
      <header class="mb-8">
        <h1 class="text-3xl font-bold text-center mb-2">
          <span class="text-crypto-bitcoin">Live</span> Crypto Tracker
        </h1>
        <p class="text-gray-400 text-center">Real-time cryptocurrency prices from Binance</p>
        
        <div class="mt-4 flex justify-center items-center space-x-4 text-sm">
          <div class="flex items-center">
            <div class="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
            <span>WebSocket Connected</span>
          </div>
          <div class="text-gray-400">Last updated: {{ lastUpdated }}</div>
        </div>
      </header>

      <div class="mb-8">
        <div class="relative">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg class="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
            </svg>
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search cryptocurrencies..."
            class="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-crypto-bitcoin focus:border-transparent"
          />
        </div>
      </div>

      <div class="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-700">
            <thead class="bg-gray-750">
              <tr>
                <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" @click="sortBy('name')">
                  <div class="flex items-center">
                    <span>Coin</span>
                    <SortIcon :direction="sortField === 'name' ? sortDirection : null" />
                  </div>
                </th>
                <th scope="col" class="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" @click="sortBy('price')">
                  <div class="flex items-center justify-end">
                    <span>Price (USD)</span>
                    <SortIcon :direction="sortField === 'price' ? sortDirection : null" />
                  </div>
                </th>
                <th scope="col" class="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" @click="sortBy('change24h')">
                  <div class="flex items-center justify-end">
                    <span>24h Change</span>
                    <SortIcon :direction="sortField === 'change24h' ? sortDirection : null" />
                  </div>
                </th>
                <th scope="col" class="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" @click="sortBy('volume24h')">
                  <div class="flex items-center justify-end">
                    <span>Volume (24h)</span>
                    <SortIcon :direction="sortField === 'volume24h' ? sortDirection : null" />
                  </div>
                </th>
                <th scope="col" class="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  <span>Chart (24h)</span>
                </th>
              </tr>
            </thead>
            <tbody class="bg-gray-800 divide-y divide-gray-700">
              <tr v-if="loading">
                <td colspan="5" class="px-6 py-8 text-center">
                  <div class="flex justify-center items-center">
                    <div class="w-8 h-8 border-4 border-crypto-bitcoin border-t-transparent rounded-full animate-spin"></div>
                    <span class="ml-3">Loading cryptocurrency data...</span>
                  </div>
                </td>
              </tr>
              <tr v-else-if="filteredCryptos.length === 0">
                <td colspan="5" class="px-6 py-8 text-center text-gray-400">
                  No cryptocurrencies found matching your search.
                </td>
              </tr>
              <CryptoRow 
                v-else 
                v-for="crypto in filteredCryptos" 
                :key="crypto.symbol"
                :crypto="crypto"
                :icon="cryptoIcons[crypto.symbol]"
              />
            </tbody>
          </table>
        </div>
      </div>

      <div class="mt-6 flex justify-between items-center text-sm text-gray-400">
        <div>{{ filteredCryptos.length }} of {{ cryptos.length }} coins</div>
        <div>Data provided by Binance WebSocket API</div>
      </div>
    </div>
  </div>
</template>
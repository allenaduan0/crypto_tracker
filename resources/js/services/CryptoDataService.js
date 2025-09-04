import axios from 'axios'

class CryptoDataService {
    constructor() {
        this.baseURL = 'https://api.binance.com/api/v3'
        this.cache = new Map()
        this.cacheDuration = 60000
    }

    async getTopCryptos(limit = 50) {
        try {
            const response = await axios.get(`${this.baseURL}/ticker/24hr`)

            const usdtPairs = response.data
                .filter(item => item.symbol.endsWith('USDT'))
                .sort((a, b) => parseFloat(b.volume) - parseFloat(a.volume))
                .slice(0, limit)

            return usdtPairs.map(item => ({
                symbol: item.symbol.replace('USDT', ''),
                price: parseFloat(item.lastPrice),
                change24h: parseFloat(item.priceChangePercent),
                volume24h: parseFloat(item.volume),
                high24: parseFloat(item.highPrice),
                low24h: parseFloat(item.lowPrice),
            }))
        } catch (error) {
            console.error('Error fetching crypto data:', error)
        }
    }

    async getCryptoIcons(limit = 50) {
        try {
            const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets', {
                params: {
                    vs_currency: 'usd',
                    order: 'market_cap_desc',
                    per_page: limit,
                    page: 1,
                    sparkline: false
                }
            })

            const iconMap = {}
            response.data.forEach(coin => {
                iconMap[coin.symbol.toUpperCase()] = coin.image
            })

            return iconMap

        } catch (error) {
            console.error('Error fetching crypto icons:', error)
            return {}
        }
    }

    async searchCryptos(query) {
        try {
            const response = await axios.get('https://api.coingecko.com/api/v3/search', {
                params: { query }
            })

            return response.data.coins.slice(0, 10).map(coin => ({
                id: coin.id,
                name: coin.name,
                symbol: coin.symbol.toUpperCase(),
                thumb: coin.thumb
            }))
        } catch (error) {
            console.error('Error searching cryptos:', error)
            return []
        }
    }
}

export default new CryptoDataService()
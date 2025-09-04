import ReconnectingWebSocket from "reconnecting-websocket";

class WebSocketService {
    constructor() {
        this.socket = null
        this.subscriptions = new Map()
        this.reconnectAttempts = 0
        this.maxReconnectAttempts = 10
    }

    connect() {
        if (this.socket) {
            return
        }

        try {
            //check the URL - by Allen
            this.socket = new ReconnectingWebSocket('wss://stream.binance.com:9443/ws/!ticker@arr')

            this.socket.onopen = () => {
                //check connection - rhed
                console.log('WebSocket connected to Binance')
                this.reconnectAttempts = 0
            }

            this.socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data)
                    this.handleMessage(data)

                } catch (error) {
                    console.error('Error parsong WebSocket message:', error)
                }
            }

            this.socket.onerror = (error) => {
                console.error('WebSocket error', error)
            }

            this.socket.onclose = () => {
                console.log('WebSocket connection closed')
                if (this.reconnectAttempts < this.maxReconnectAttempts) {
                    setTimeout(() => {
                        this.reconnectAttempts++
                        this.connect()
                    }, 3000)
                }
            }
        } catch (error) {
            console.error('Failed to create WebSocket connection:', error)
        }
    }

    handleMessage(data) {
        if (!Array.isArray(data)) return

        data.forEach(ticker => {
            const symbol = ticker.s
            if (this.subscriptions.has(symbol)) {
                const callback = this.subscriptions.get(symbol)
                callback(ticker)

            }
        })
    }

    subscribe(symbol, callback) {
        const normalizedSymbol = symbol.toUpperCase()
        this.subscriptions.set(normalizedSymbol, callback)

        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            this.connect()
        }
    }

    unsubscribe(symbol) {
        const normalizedSymbol = symbol.toUpperCase()
        this.subscriptions.delete(normalizedSymbol)

        if (this.subscriptions.size === 0) {
            this.disconnect()
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.close()
            this.socket = null
        }
        this.subscriptions.clear()
    }
}

export default new WebSocketService()
/**
 * usePriceFast - Максимально оптимизированный хук для получения цен в реальном времени
 * Использует комбинацию WebSocket + HTTP polling для лучшей производительности
 */

import { useEffect, useState, useRef, useCallback } from 'react'
import { delayFetch } from '../utils/delayFetch'

const API_BASE = import.meta.env.VITE_API_URL || ''
const WS_BASE = import.meta.env.VITE_WS_URL || ''

export const usePriceFast = (exchange, symbol) => {
  const [price, setPrice] = useState(0)
  const [bid, setBid] = useState(0)
  const [ask, setAsk] = useState(0)
  const [loading, setLoading] = useState(true)
  const wsRef = useRef(null)
  const pollIntervalRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)
  const mountedRef = useRef(true)

  // WebSocket подключение для real-time цен
  const connectWebSocket = useCallback(() => {
    try {
      const sym = symbol.replace('/', '')
      const wsUrl = `${WS_BASE}/ws/ticker/${exchange}/${sym}`
      
      wsRef.current = new WebSocket(wsUrl)
      
      wsRef.current.onopen = () => {
        if (mountedRef.current) {
          console.log('[PRICE] WebSocket подключен')
          setLoading(false)
        }
      }
      
      wsRef.current.onmessage = (event) => {
        if (mountedRef.current) {
          try {
            const data = JSON.parse(event.data)
            if (data.type === 'ticker') {
              // Обновляем цену максимально быстро
              if (data.last !== undefined) setPrice(data.last)
              if (data.bid !== undefined) setBid(data.bid)
              if (data.ask !== undefined) setAsk(data.ask)
            }
          } catch (e) {
            console.error('[PRICE] WebSocket parse error', e)
          }
        }
      }
      
      wsRef.current.onerror = (error) => {
        console.log('[PRICE] WebSocket error, используем HTTP')
        // HTTP polling будет использоваться как fallback
      }
      
      wsRef.current.onclose = () => {
        if (mountedRef.current) {
          // Переподключение - 100ms
          reconnectTimeoutRef.current = setTimeout(connectWebSocket, 100)
        }
      }
    } catch (e) {
      console.log('[PRICE] WebSocket connection failed', e)
    }
  }, [exchange, symbol])

  // HTTP fast polling как fallback и резервный источник
  const pollPrice = useCallback(async () => {
    if (!mountedRef.current) return
    
    try {
      const sym = symbol.replace('/', '')
      const response = await delayFetch(`/api/price-fast/${exchange}/${sym}`)
      
      if (!response.ok) {
        console.log('[PRICE] HTTP poll failed with status', response.status)
        return
      }
      
      const data = await response.json()
      
      if (mountedRef.current) {
        if (data.lastPrice !== undefined) setPrice(data.lastPrice)
        if (data.bid !== undefined) setBid(data.bid)
        if (data.ask !== undefined) setAsk(data.ask)
        setLoading(false)
      }
    } catch (e) {
      console.error('[PRICE] Poll error', e)
    }
  }, [exchange, symbol])

  // Инициализация
  useEffect(() => {
    mountedRef.current = true
    
    // Стартуем WebSocket
    connectWebSocket()
    
    // HTTP polling каждые 500ms (только как fallback если WebSocket не работает)
    pollPrice() // первый запрос сразу
    pollIntervalRef.current = setInterval(pollPrice, 500)
    
    return () => {
      mountedRef.current = false
      
      // Очистка
      if (wsRef.current) {
        wsRef.current.close()
        wsRef.current = null
      }
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [exchange, symbol, connectWebSocket, pollPrice])

  return { price, bid, ask, loading }
}

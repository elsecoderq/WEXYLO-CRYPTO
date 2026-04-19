/**
 * TradeTerminal.jsx - Модульный торговый терминал с перетаскиваемыми виджетами
 * Полностью переработанный дизайн в профессиональном стиле
 */

import { useState, useEffect, useRef, useCallback, useMemo, memo, Component } from 'react'
import { motion } from 'framer-motion'
import { createChart, CrosshairMode } from 'lightweight-charts'
import { useApi } from '../App'
import { delayFetch } from '../utils/delayFetch'

import {
  ChevronDown,
  ChevronRight,
  Star,
  Clock,
  Link2,
  Link2Off,
  ExternalLink,
  Zap,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Wifi,
  WifiOff,
  Loader2,
  Activity,
  TrendingUp,
  TrendingDown,
  Settings,
  X,
  Maximize2,
  Minimize2,
  BarChart3,
  Pencil,
  Minus,
  Plus,
  Move,
  Circle,
  Square,
  Type,
  Ruler,
  TrendingFlat,
  ArrowUpRight,
  ArrowDownRight,
  LineChart,
  AreaChart,
  BarChart2,
  CandlestickChart,
  MousePointer
} from 'lucide-react'

import './TradeTerminal.css'

// ============ SUPPORTED EXCHANGES ============

const SUPPORTED_EXCHANGES = {
  bybit: {
    name: 'Bybit',
    logo: '📊',
    color: '#FF6B35',
    instructions: [
      'Войдите в аккаунт Bybit',
      'Перейдите в "Аккаунт и безопасность" → "API ключи"',
      'Создайте новый API ключ',
      'Выберите права: "Чтение" и "Торговля"',
      'Скопируйте API Key и Secret Key'
    ],
    apiDocs: 'https://www.bybit.com/help/en-US/Article/Bybit-APIs'
  },
  binance: {
    name: 'Binance',
    logo: '🟡',
    color: '#F0B90B',
    instructions: [
      'Войдите в аккаунт Binance',
      'Перейдите в "Управление API"',
      'Создайте новый API ключ',
      'Включите доступ к futures и spot',
      'Скопируйте API Key и Secret Key'
    ],
    apiDocs: 'https://www.binance.com/ru/trade-margin?type=futures'
  },
  okx: {
    name: 'OKX',
    logo: '🔵',
    color: '#000000',
    instructions: [
      'Войдите в аккаунт OKX',
      'Перейдите в "Аккаунт" → "API ключи"',
      'Создайте API ключ с правами "Чтение" и "Торговля"',
      'Убедитесь, что разрешены фьючерсы',
      'Скопируйте API Key и Secret Key'
    ],
    apiDocs: 'https://www.okx.com/ru/trade-futures/btc-usdt-swap'
  },
  coinbase: {
    name: 'Coinbase',
    logo: '🟢',
    color: '#0052FF',
    instructions: [
      'Войдите в аккаунт Coinbase',
      'Перейдите в "Настройки" → "API ключи"',
      'Создайте новый API ключ',
      'Выберите права на чтение и торговлю',
      'Скопируйте API Key и Secret Key'
    ],
    apiDocs: 'https://www.coinbase.com/ru/trade/exchange'
  },
  bingx: {
    name: 'BingX',
    logo: '🟣',
    color: '#8247E5',
    instructions: [
      'Войдите в аккаунт BingX',
      'Перейдите в "Управление API"',
      'Создайте новый API ключ',
      'Выберите права "Futures Trading" и "Spot Trading"',
      'Скопируйте API Key и Secret Key'
    ],
    apiDocs: 'https://www.bingx.com/ru-ru/trade/futures/BTC-USDT'
  },
  bitget: {
    name: 'Bitget',
    logo: '🟠',
    color: '#FFD700',
    instructions: [
      'Войдите в аккаунт Bitget',
      'Перейдите в "Аккаунт" → "API ключи"',
      'Создайте API ключ с правами на торговлю',
      'Включите фьючерсную торговлю',
      'Скопируйте API Key и Secret Key'
    ],
    apiDocs: 'https://www.bitget.com/ru/trade/linear/BTCUSDT'
  }
}

// API_BASE теперь не нужен - используем относительные пути через Vite прокси

// ============ ERROR BOUNDARY ============

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#131722] flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <Activity className="w-12 h-12 text-rose-500 mx-auto mb-4" />
            <h2 className="text-xl text-white mb-2 font-semibold">Ошибка терминала</h2>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white text-sm rounded-xl transition"
            >
              Перезагрузить
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============ UTILITY FUNCTIONS ============

const formatPrice = (price, decimals = 2) => {
  try {
    if (!price || isNaN(price)) return '-.--'
    return Number(price).toLocaleString('en-US', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    })
  } catch (e) {
    return '-.--'
  }
}

const formatPercent = (value) => {
  try {
    if (value === null || value === undefined || isNaN(value)) return '-.--%'
    const sign = value >= 0 ? '+' : ''
    return `${sign}${Number(value).toFixed(2)}%`
  } catch (e) {
    return '-.--%'
  }
}

const formatVolume = (vol) => {
  try {
    if (!vol || isNaN(vol)) return '0'
    if (vol >= 1e9) return (vol / 1e9).toFixed(2) + 'B'
    if (vol >= 1e6) return (vol / 1e6).toFixed(2) + 'M'
    if (vol >= 1e3) return (vol / 1e3).toFixed(2) + 'K'
    return vol.toFixed(2)
  } catch (e) {
    return '0'
  }
}

const formatTime = (timestamp) => {
  try {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  } catch (e) {
    return '--:--'
  }
}

// ============ INDICATOR CALCULATIONS ============

const calculateRSI = useCallback((data, period = 14) => {
  if (data.length < period + 1) return []
  const result = []
  let gains = 0
  let losses = 0
  
  // First RSI calculation using smoothed averages
  for (let i = 1; i <= period; i++) {
    const change = data[i].close - data[i - 1].close
    if (change > 0) gains += change
    else losses -= change
  }
  
  let avgGain = gains / period
  let avgLoss = losses / period
  
  for (let i = period; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close
    const gain = change > 0 ? change : 0
    const loss = change < 0 ? -change : 0
    
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
    const rsi = 100 - (100 / (1 + rs))
    result.push({ time: data[i].time, value: rsi })
  }
  return result
}, [])

const calculateMACD = useCallback((data, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) => {
  if (data.length < slowPeriod) return { macd: [], signal: [], histogram: [] }
  
  const calculateEMA = (values, period) => {
    const multiplier = 2 / (period + 1)
    const ema = [values[0]]
    for (let i = 1; i < values.length; i++) {
      ema.push((values[i] - ema[i - 1]) * multiplier + ema[i - 1])
    }
    return ema
  }
  
  const prices = data.map(d => d.close)
  const fastEMA = calculateEMA(prices, fastPeriod)
  const slowEMA = calculateEMA(prices, slowPeriod)
  
  const macdLine = fastEMA.map((fast, i) => fast - slowEMA[i])
  const signalLine = calculateEMA(macdLine, signalPeriod)
  const histogram = macdLine.map((macd, i) => macd - signalLine[i])
  
  const macd = data.map((d, i) => ({ time: d.time, value: macdLine[i] }))
  const signal = data.map((d, i) => ({ time: d.time, value: signalLine[i] }))
  const hist = data.map((d, i) => ({ time: d.time, value: histogram[i], color: histogram[i] >= 0 ? '#26a69a' : '#ef5350' }))
  
  return { macd, signal, histogram: hist }
}, [])

const calculateBollingerBands = useCallback((data, period = 20, stdDev = 2) => {
  if (data.length < period) return { upper: [], middle: [], lower: [] }
  
  const result = { upper: [], middle: [], lower: [] }
  
  for (let i = period - 1; i < data.length; i++) {
    const slice = data.slice(i - period + 1, i + 1)
    const sma = slice.reduce((a, b) => a + b.close, 0) / period
    
    const squaredDiffs = slice.map(d => Math.pow(d.close - sma, 2))
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period
    const std = Math.sqrt(variance)
    
    result.middle.push({ time: data[i].time, value: sma })
    result.upper.push({ time: data[i].time, value: sma + stdDev * std })
    result.lower.push({ time: data[i].time, value: sma - stdDev * std })
  }
  
  return result
}, [])

const calculateVWAP = useCallback((data) => {
  if (data.length === 0) return []
  
  const result = []
  let cumulativeTPV = 0
  let cumulativeVolume = 0
  
  for (let i = 0; i < data.length; i++) {
    const d = data[i]
    const typicalPrice = (d.high + d.low + d.close) / 3
    const tpv = typicalPrice * (d.volume || 1)
    
    cumulativeTPV += tpv
    cumulativeVolume += (d.volume || 1)
    
    const vwap = cumulativeVolume > 0 ? cumulativeTPV / cumulativeVolume : typicalPrice
    result.push({ time: d.time, value: vwap })
  }
  
  return result
}, [])

const calculateATR = useCallback((data, period = 14) => {
  if (data.length < period + 1) return []
  
  const result = []
  const tr = []
  
  // Calculate True Range
  for (let i = 1; i < data.length; i++) {
    const high = data[i].high
    const low = data[i].low
    const prevClose = data[i - 1].close
    
    const tr1 = high - low
    const tr2 = Math.abs(high - prevClose)
    const tr3 = Math.abs(low - prevClose)
    
    tr.push(Math.max(tr1, tr2, tr3))
  }
  
  // First ATR is simple average
  let atr = tr.slice(0, period).reduce((a, b) => a + b, 0) / period
  
  for (let i = 0; i < tr.length; i++) {
    if (i >= period) {
      atr = (atr * (period - 1) + tr[i]) / period
    }
    if (i >= period - 1) {
      result.push({ time: data[i + 1].time, value: atr })
    }
  }
  
  return result
}, [])

const calculateStochastic = useCallback((data, period = 14, smoothK = 3, smoothD = 3) => {
  if (data.length < period + smoothK) return { k: [], d: [] }
  
  const resultK = []
  const rawK = []
  
  for (let i = period - 1; i < data.length; i++) {
    const slice = data.slice(i - period + 1, i + 1)
    const high = Math.max(...slice.map(d => d.high))
    const low = Math.min(...slice.map(d => d.low))
    const close = data[i].close
    
    const k = high === low ? 50 : ((close - low) / (high - low)) * 100
    rawK.push(k)
  }
  
  // Smooth %K
  for (let i = smoothK - 1; i < rawK.length; i++) {
    const slice = rawK.slice(i - smoothK + 1, i + 1)
    const smoothedK = slice.reduce((a, b) => a + b, 0) / smoothK
    resultK.push({ time: data[i + period].time, value: smoothedK })
  }
  
  // Calculate %D (smoothed %K)
  const resultD = []
  for (let i = smoothD - 1; i < resultK.length; i++) {
    const slice = resultK.slice(i - smoothD + 1, i + 1)
    const smoothedD = slice.reduce((a, b) => a + b.value, 0) / smoothD
    resultD.push({ time: resultK[i].time, value: smoothedD })
  }
  
  return { k: resultK, d: resultD }
}, [])

// ============ WIDGET CONTAINER ============

const WidgetContainer = ({ title, children, onClose, minHeight = '200px', className = '', headerClassName = '' }) => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  
  return (
    <div className={`h-full w-full flex flex-col bg-[#131722] rounded-lg border border-[#2A2E39] overflow-hidden ${className}`}>
      {/* Widget Header - минималистичный */}
      <div className={`flex-shrink-0 flex items-center justify-between px-3 py-2 bg-[#1C1F2E] border-b border-[#2A2E39] cursor-move select-none ${headerClassName}`}>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-white/70 tracking-wide">{title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className="p-1 hover:bg-white/10 rounded transition"
          >
            {isCollapsed ? <Maximize2 className="w-3 h-3 text-white/40" /> : <Minimize2 className="w-3 h-3 text-white/40" />}
          </button>
          {onClose && (
            <button 
              onClick={onClose} 
              className="p-1 hover:bg-white/10 rounded transition"
            >
              <X className="w-3 h-3 text-white/40" />
            </button>
          )}
        </div>
      </div>
      
      {/* Widget Content */}
      <div className={`flex-1 overflow-hidden ${isCollapsed ? 'hidden' : ''}`} style={{ minHeight: isCollapsed ? '0' : minHeight }}>
        {children}
      </div>
    </div>
  )
}

// ============ TRADING CHART WIDGET ============

const TradingChartWidget = memo(({ symbol, exchange, interval }) => {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const seriesRef = useRef(null)
  const candlesRef = useRef([])
  const wsConnectionRef = useRef(null)
  
  const [candles, setCandles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showSMA, setShowSMA] = useState(false)
  const [showEMA, setShowEMA] = useState(false)
  const [showRSI, setShowRSI] = useState(false)
  const [showMACD, setShowMACD] = useState(false)
  const [showBB, setShowBB] = useState(false)
  const [showVWAP, setShowVWAP] = useState(false)
  const [showATR, setShowATR] = useState(false)
  const [chartType, setChartType] = useState('candlestick') // candlestick, line, area, bars
  const [drawingTool, setDrawingTool] = useState('cursor') // cursor, hline, trendline, rectangle
  const [legendData, setLegendData] = useState({ open: 0, high: 0, low: 0, close: 0 })
  const [showIndicatorsMenu, setShowIndicatorsMenu] = useState(false)
  const [showChartTypeMenu, setShowChartTypeMenu] = useState(false)
  const [showDrawingMenu, setShowDrawingMenu] = useState(false)
  
  const smaSeriesRef = useRef(null)
  const emaSeriesRef = useRef(null)
  const rsiSeriesRef = useRef(null)
  const macdSeriesRef = useRef(null)
  const macdSignalRef = useRef(null)
  const macdHistRef = useRef(null)
  const bbSeriesRef = useRef({ upper: null, middle: null, lower: null })
  const vwapSeriesRef = useRef(null)
  const atrSeriesRef = useRef(null)
  const areaSeriesRef = useRef(null)
  const lineSeriesRef = useRef(null)
  const barSeriesRef = useRef(null)

  const calculateSMA = useCallback((data, period = 20) => {
    if (data.length < period) return []
    const result = []
    for (let i = period - 1; i < data.length; i++) {
      const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b.close, 0)
      result.push({ time: data[i].time, value: sum / period })
    }
    return result
  }, [])

  const calculateEMA = useCallback((data, period = 20) => {
    if (data.length < period) return []
    const result = []
    const multiplier = 2 / (period + 1)
    let ema = data.slice(0, period).reduce((a, b) => a + b.close, 0) / period
    result.push({ time: data[period - 1].time, value: ema })
    for (let i = period; i < data.length; i++) {
      ema = (data[i].close - ema) * multiplier + ema
      result.push({ time: data[i].time, value: ema })
    }
    return result
  }, [])

  const smaData = useMemo(() => calculateSMA(candles), [candles, calculateSMA])
  const emaData = useMemo(() => calculateEMA(candles), [candles, calculateEMA])
  const rsiData = useMemo(() => calculateRSI(candles), [candles, calculateRSI])
  const macdData = useMemo(() => calculateMACD(candles), [candles, calculateMACD])
  const bbData = useMemo(() => calculateBollingerBands(candles), [candles, calculateBollingerBands])
  const vwapData = useMemo(() => calculateVWAP(candles), [candles, calculateVWAP])
  const atrData = useMemo(() => calculateATR(candles), [candles, calculateATR])

  // Fetch initial candles
  useEffect(() => {
    let mounted = true
    let refreshInterval = null
    
    const fetchCandles = async (isInitial = false) => {
      if (!mounted) return
      if (isInitial) {
        setLoading(true)
        setError(null)
      }
      
      try {
        const sym = symbol.replace('/', '')
        const timestamp = Date.now()
        const res = await delayFetch(`/api/klines/${exchange}/${sym}/${interval}?limit=2000&t=${timestamp}`)
        
        if (!res.ok) throw new Error('Failed to fetch')
        
        const data = await res.json()
        const candlesData = data?.candles || data
        
        if (Array.isArray(candlesData) && candlesData.length > 0 && mounted) {
          const formatted = candlesData.map(c => ({
            time: c.time || Math.floor(new Date(c[0]).getTime() / 1000),
            open: parseFloat(c.open ?? c[1] ?? 0),
            high: parseFloat(c.high ?? c[2] ?? 0),
            low: parseFloat(c.low ?? c[3] ?? 0),
            close: parseFloat(c.close ?? c[4] ?? 0),
            volume: parseFloat(c.volume ?? c[5] ?? 0)
          })).sort((a, b) => a.time - b.time)
          
          candlesRef.current = formatted
          setCandles(formatted)
        } else if (isInitial && mounted) {
          setError('Нет данных')
        }
      } catch (e) {
        if (isInitial && mounted) setError('Ошибка загрузки')
      } finally {
        if (isInitial && mounted) setLoading(false)
      }
    }
    
    fetchCandles(true)  // Initial load
    
    // Fallback polling: если WebSocket не активен, обновляем каждые 100ms
    refreshInterval = setInterval(() => {
      if (mounted && (!wsConnectionRef.current || wsConnectionRef.current.readyState !== WebSocket.OPEN)) {
        if (!wsConnectionRef.current || wsConnectionRef.current.readyState !== WebSocket.OPEN) {
          console.log('[Chart] WebSocket неактивен, используем HTTP fallback')
        }
        fetchCandles(false)  // Polling без обновления UI
      }
    }, 100)
    
    return () => {
      mounted = false
      if (refreshInterval) clearInterval(refreshInterval)
    }
  }, [symbol, exchange, interval])

  // Initialize chart
  useEffect(() => {
    if (!containerRef.current) return
    
    if (chartRef.current) {
      try { chartRef.current.remove() } catch (e) {}
      chartRef.current = null
    }

    const container = containerRef.current
    const rect = container.getBoundingClientRect()
    const width = rect.width || 800
    const height = rect.height || 400

    try {
      const chart = createChart(container, {
        width,
        height,
        layout: {
          background: { color: '#131722' },
          textColor: '#787B86',
          fontFamily: "'Inter', 'Roboto', sans-serif",
        },
        grid: {
          vertLines: { color: 'rgba(255,255,255,0.03)' },
          horzLines: { color: 'rgba(255,255,255,0.03)' },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
          vertLine: { color: '#6b7280', width: 1, style: 2, labelBackgroundColor: '#2A2E39' },
          horzLine: { color: '#6b7280', width: 1, style: 2, labelBackgroundColor: '#2A2E39' },
        },
        rightPriceScale: {
          borderColor: '#2A2E39',
          scaleMargins: { top: 0.1, bottom: 0.2 },
        },
        timeScale: {
          borderColor: '#2A2E39',
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 10,
          barSpacing: 8,
        },
        watermark: {
          color: 'rgba(255, 255, 255, 0.06)',
          visible: true,
          text: `${symbol.replace('/', '')} | ${interval.toUpperCase()} | ${exchange.toUpperCase()}`,
          fontSize: 48,
          horzAlign: 'center',
          vertAlign: 'center',
        },
      })

      // Candlestick series
      const series = chart.addCandlestickSeries({
        upColor: '#26a69a',
        downColor: '#ef5350',
        borderUpColor: '#26a69a',
        borderDownColor: '#ef5350',
        wickUpColor: '#26a69a',
        wickDownColor: '#ef5350',
      })

      // Line series (for line/area charts)
      const lineSeries = chart.addLineSeries({
        color: '#2196F3',
        lineWidth: 2,
        priceLineVisible: false,
        visible: false,
      })

      // Area series
      const areaSeries = chart.addAreaSeries({
        topColor: 'rgba(33, 150, 243, 0.4)',
        bottomColor: 'rgba(33, 150, 243, 0.05)',
        lineColor: '#2196F3',
        lineWidth: 2,
        priceLineVisible: false,
        visible: false,
      })

      // Bar series
      const barSeries = chart.addBarSeries({
        upColor: '#26a69a',
        downColor: '#ef5350',
        priceLineVisible: false,
        visible: false,
      })

      // SMA series
      const smaSeries = chart.addLineSeries({
        color: '#3b82f6',
        lineWidth: 2,
        priceLineVisible: false,
        visible: false,
      })
      
      // EMA series
      const emaSeries = chart.addLineSeries({
        color: '#8b5cf6',
        lineWidth: 2,
        priceLineVisible: false,
        visible: false,
      })

      // RSI series (separate pane)
      const rsiSeries = chart.addLineSeries({
        color: '#f59e0b',
        lineWidth: 2,
        priceLineVisible: false,
        visible: false,
        priceScaleId: 'rsi',
      })

      // MACD series (separate pane)
      const macdSeries = chart.addHistogramSeries({
        priceLineVisible: false,
        visible: false,
        priceScaleId: 'macd',
      })
      const macdSignalSeries = chart.addLineSeries({
        color: '#ff9800',
        lineWidth: 1,
        priceLineVisible: false,
        visible: false,
        priceScaleId: 'macd',
      })

      // Bollinger Bands series
      const bbUpperSeries = chart.addLineSeries({
        color: 'rgba(156, 39, 176, 0.5)',
        lineWidth: 1,
        priceLineVisible: false,
        visible: false,
      })
      const bbMiddleSeries = chart.addLineSeries({
        color: '#9c27b0',
        lineWidth: 1,
        priceLineVisible: false,
        visible: false,
      })
      const bbLowerSeries = chart.addLineSeries({
        color: 'rgba(156, 39, 176, 0.5)',
        lineWidth: 1,
        priceLineVisible: false,
        visible: false,
      })

      // VWAP series
      const vwapSeries = chart.addLineSeries({
        color: '#00bcd4',
        lineWidth: 2,
        priceLineVisible: false,
        visible: false,
      })

      // ATR series (separate pane)
      const atrSeries = chart.addLineSeries({
        color: '#607d8b',
        lineWidth: 1,
        priceLineVisible: false,
        visible: false,
        priceScaleId: 'atr',
      })

      // Setup separate panes for RSI, MACD, ATR
      chart.priceScale('rsi').applyOptions({
        visible: false,
      })
      chart.priceScale('macd').applyOptions({
        visible: false,
      })
      chart.priceScale('atr').applyOptions({
        visible: false,
      })

      chartRef.current = chart
      seriesRef.current = series
      lineSeriesRef.current = lineSeries
      areaSeriesRef.current = areaSeries
      barSeriesRef.current = barSeries
      smaSeriesRef.current = smaSeries
      emaSeriesRef.current = emaSeries
      rsiSeriesRef.current = rsiSeries
      macdSeriesRef.current = macdSeries
      macdSignalRef.current = macdSignalSeries
      bbSeriesRef.current = { upper: bbUpperSeries, middle: bbMiddleSeries, lower: bbLowerSeries }
      vwapSeriesRef.current = vwapSeries
      atrSeriesRef.current = atrSeries

      // Subscribe to crosshair move for legend
      chart.subscribeCrosshairMove(param => {
        if (param.time && seriesRef.current) {
          const data = param.seriesData.get(seriesRef.current)
          if (data) {
            setLegendData({
              open: data.open,
              high: data.high,
              low: data.low,
              close: data.close
            })
          }
        }
      })

      const resizeObserver = new ResizeObserver(entries => {
        if (entries[0] && chartRef.current) {
          const { width, height } = entries[0].contentRect
          if (width > 0 && height > 0) {
            try {
              chartRef.current.applyOptions({ width, height })
            } catch (e) {}
          }
        }
      })
      resizeObserver.observe(container)

      return () => {
        resizeObserver.disconnect()
        try { chart.remove() } catch (e) {}
      }
    } catch (e) {
      console.error('Chart init error:', e)
    }
  }, [])

  // Update chart data
  useEffect(() => {
    if (!seriesRef.current || candles.length === 0) return
    
    try {
      // Set candle data
      seriesRef.current.setData(candles)
      
      // Update line/area/bar series data
      if (lineSeriesRef.current) {
        lineSeriesRef.current.setData(candles.map(c => ({ time: c.time, value: c.close })))
      }
      if (areaSeriesRef.current) {
        areaSeriesRef.current.setData(candles.map(c => ({ time: c.time, value: c.close })))
      }
      if (barSeriesRef.current) {
        barSeriesRef.current.setData(candles.map(c => ({
          time: c.time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        })))
      }
      
      // Toggle visibility based on chart type
      const isCandlestick = chartType === 'candlestick'
      const isLine = chartType === 'line'
      const isArea = chartType === 'area'
      const isBars = chartType === 'bars'
      
      if (seriesRef.current) seriesRef.current.applyOptions({ visible: isCandlestick })
      if (lineSeriesRef.current) lineSeriesRef.current.applyOptions({ visible: isLine })
      if (areaSeriesRef.current) areaSeriesRef.current.applyOptions({ visible: isArea })
      if (barSeriesRef.current) barSeriesRef.current.applyOptions({ visible: isBars })
      
      // Fit content
      try {
        const timeScale = chartRef.current?.timeScale()
        if (timeScale && candles.length > 0) {
          const visibleBars = 100
          const lastIndex = candles.length - 1
          const firstVisible = Math.max(0, lastIndex - visibleBars)
          
          timeScale.setVisibleLogicalRange({
            from: firstVisible,
            to: lastIndex + 10
          })
        }
      } catch (e) {}
      
      // Update indicators
      try {
        // SMA
        if (showSMA && smaSeriesRef.current) {
          smaSeriesRef.current.setData(smaData)
          smaSeriesRef.current.applyOptions({ visible: true })
        } else if (smaSeriesRef.current) {
          smaSeriesRef.current.applyOptions({ visible: false })
        }
        
        // EMA
        if (showEMA && emaSeriesRef.current) {
          emaSeriesRef.current.setData(emaData)
          emaSeriesRef.current.applyOptions({ visible: true })
        } else if (emaSeriesRef.current) {
          emaSeriesRef.current.applyOptions({ visible: false })
        }
        
        // RSI
        if (showRSI && rsiSeriesRef.current && rsiData.length > 0) {
          rsiSeriesRef.current.setData(rsiData)
          rsiSeriesRef.current.applyOptions({ visible: true })
          chartRef.current?.priceScale('rsi').applyOptions({ visible: true })
        } else if (rsiSeriesRef.current) {
          rsiSeriesRef.current.applyOptions({ visible: false })
          chartRef.current?.priceScale('rsi').applyOptions({ visible: false })
        }
        
        // MACD
        if (showMACD && macdSeriesRef.current && macdData.histogram?.length > 0) {
          macdSeriesRef.current.setData(macdData.histogram.map(h => ({
            time: h.time,
            value: h.value,
            color: h.color,
          })))
          macdSeriesRef.current.applyOptions({ visible: true })
          
          if (macdSignalRef.current && macdData.signal?.length > 0) {
            macdSignalRef.current.setData(macdData.signal)
            macdSignalRef.current.applyOptions({ visible: true })
          }
          chartRef.current?.priceScale('macd').applyOptions({ visible: true })
        } else if (macdSeriesRef.current) {
          macdSeriesRef.current.applyOptions({ visible: false })
          if (macdSignalRef.current) macdSignalRef.current.applyOptions({ visible: false })
          chartRef.current?.priceScale('macd').applyOptions({ visible: false })
        }
        
        // Bollinger Bands
        if (showBB && bbSeriesRef.current.upper && bbData.upper?.length > 0) {
          bbSeriesRef.current.upper.setData(bbData.upper)
          bbSeriesRef.current.upper.applyOptions({ visible: true })
          bbSeriesRef.current.middle.setData(bbData.middle)
          bbSeriesRef.current.middle.applyOptions({ visible: true })
          bbSeriesRef.current.lower.setData(bbData.lower)
          bbSeriesRef.current.lower.applyOptions({ visible: true })
        } else if (bbSeriesRef.current.upper) {
          bbSeriesRef.current.upper.applyOptions({ visible: false })
          bbSeriesRef.current.middle.applyOptions({ visible: false })
          bbSeriesRef.current.lower.applyOptions({ visible: false })
        }
        
        // VWAP
        if (showVWAP && vwapSeriesRef.current && vwapData.length > 0) {
          vwapSeriesRef.current.setData(vwapData)
          vwapSeriesRef.current.applyOptions({ visible: true })
        } else if (vwapSeriesRef.current) {
          vwapSeriesRef.current.applyOptions({ visible: false })
        }
        
        // ATR
        if (showATR && atrSeriesRef.current && atrData.length > 0) {
          atrSeriesRef.current.setData(atrData)
          atrSeriesRef.current.applyOptions({ visible: true })
          chartRef.current?.priceScale('atr').applyOptions({ visible: true })
        } else if (atrSeriesRef.current) {
          atrSeriesRef.current.applyOptions({ visible: false })
          chartRef.current?.priceScale('atr').applyOptions({ visible: false })
        }
      } catch (e) {
        console.error('Indicator update error:', e)
      }
    } catch (e) {
      console.error('Data update error:', e)
    }
  }, [candles, showSMA, showEMA, showRSI, showMACD, showBB, showVWAP, showATR, chartType, smaData, emaData, rsiData, macdData, bbData, vwapData, atrData])

  // Быстрое обновление графика БЕЗ задержки
  const updateChartData = useCallback((newCandle) => {
    if (!newCandle) {
      console.error('[Chart] ❌ updateChartData: newCandle is null/undefined')
      return
    }
    
    if (!seriesRef.current) {
      console.error('[Chart] ❌ updateChartData: seriesRef.current is null')
      return
    }
    
    try {
      const currentData = candlesRef.current
      if (!currentData || currentData.length === 0) {
        console.warn('[Chart] ⚠️ updateChartData: no current data')
        return
      }
      
      const lastCandle = currentData[currentData.length - 1]
      if (!lastCandle) {
        console.error('[Chart] ❌ updateChartData: lastCandle is null')
        return
      }
      
      // Валидация новой свечи
      if (!newCandle.time  || isNaN(newCandle.close) || isNaN(newCandle.high) || isNaN(newCandle.low)) {
        console.warn('[Chart] ⚠️ updateChartData: invalid candle data', newCandle)
        return
      }
      
      if (lastCandle.time === newCandle.time) {
        // Обновляем существующую свечу
        const updated = {
          time: lastCandle.time,
          open: lastCandle.open,
          close: parseFloat(newCandle.close),
          high: Math.max(parseFloat(lastCandle.high), parseFloat(newCandle.close)),
          low: Math.min(parseFloat(lastCandle.low), parseFloat(newCandle.close)),
          volume: parseFloat(newCandle.volume || lastCandle.volume || 0)
        }
        candlesRef.current[candlesRef.current.length - 1] = updated
        seriesRef.current.update(updated)
        // console.log('[Chart] 📊 Свеча обновлена (локально)', updated)
      } 
      else if 
      (newCandle.time > lastCandle.time) {
        // Добавляем новую свечу
        const newCandleData = {
          time: newCandle.time,
          open: parseFloat(newCandle.open || lastCandle.close),
          high: parseFloat(newCandle.high),
          low: parseFloat(newCandle.low),
          close: parseFloat(newCandle.close),
          volume: parseFloat(newCandle.volume || 0)
        }
        candlesRef.current.push(newCandleData)
        seriesRef.current.update(newCandleData)
        // console.log('[Chart] 🆕 Новая свеча добавлена', newCandleData)
      } else {
        console.warn('[Chart] ⚠️ updateChartData: candle time is in past', { lastTime: lastCandle.time, newTime: newCandle.time })
      }
    } catch (e) {
      console.error('[Chart] ❌ updateChartData error:', {
        error: e.message,
        newCandle: newCandle,
        seriesRef: seriesRef.current ? 'exists' : 'null',
        candleCount: candlesRef.current?.length || 0
      })
    }
  }, [])

  // WebSocket for REAL-TIME updates (основной источник!)
  useEffect(() => {
    let mounted = true
    let reconnectTimeout = null
    let reconnectAttempts = 0
    let wsRef = null  // Локальная ссылка для отслеживания
    const maxReconnectAttempts = 10
    const baseReconnectDelay = 500  // Начальная задержка 500ms
    
    const connect = () => {
      if (!mounted) return
      if (reconnectAttempts >= maxReconnectAttempts) {
        console.log(`[Chart] ❌ Максимум попыток переподключения (${maxReconnectAttempts}) - используем только HTTP fallback`)
        return
      }
      
      try {
        const sym = symbol.replace('/', '')
        const wsUrl = `/ws/kline/${exchange}/${sym}/${interval}`
        
        // Закрываем старое соединение если есть
        if (wsRef && wsRef.readyState !== WebSocket.CLOSED && wsRef.readyState !== WebSocket.CLOSING) {
          try {
            wsRef.close(1000, 'Reconnecting')
          } catch (e) {}
        }
        
        wsRef = new WebSocket(wsUrl)
        wsConnectionRef.current = wsRef
        
        // Таймаут для автоматического закрытия если соединение не открывается
        const openTimeout = setTimeout(() => {
          if (wsRef && wsRef.readyState !== WebSocket.OPEN) {
            console.log(`[Chart] ⏱️ Таймаут ожидания открытия WebSocket`)
            try {
              wsRef.close()
            } catch (e) {}
          }
        }, 5000)
        
        wsRef.onopen = () => {
          clearTimeout(openTimeout)
          if (!mounted) {
            try { wsRef.close() } catch (e) {}
            return
          }
          reconnectAttempts = 0
          console.log(`[Chart] ✅ WebSocket подключен: ${wsUrl}`)
        }
        
        wsRef.onmessage = (event) => {
          if (!mounted) return
          
          try {
            const data = JSON.parse(event.data)
            
            // Пропускаем heartbeat и служебные сообщения
            if (data.type === 'ping' || data.type === 'pong') {
              return
            }
            
            if (data.type === 'kline' && data.data) {
              const kline = data.data
              const newCandle = {
                time: kline.time,
                open: kline.open,
                high: kline.high,
                low: kline.low,
                close: kline.close,
                volume: kline.volume
              }
              
              // Сразу обновляем БЕЗ задержки
              updateChartData(newCandle)
            } else if (data.error) {
              console.error(`[Chart] ❌ Ошибка от сервера:`, data.error)
            }
          } catch (e) {
            console.error(`[Chart] ❌ Ошибка парсинга сообщения:`, e.message)
          }
        }
        
        wsRef.onerror = (err) => {
          clearTimeout(openTimeout)
          console.error(`[Chart] ❌ WebSocket ошибка`)
        }
        
        wsRef.onclose = (event) => {
          clearTimeout(openTimeout)
          wsConnectionRef.current = null
          
          if (!mounted) return
          
          console.log(`[Chart] 🔌 WebSocket закрыт (код: ${event.code}, причина: ${event.reason || 'unknown'})`)
          
          // Не переподключаемся при нормальном закрытии
          if (event.code === 1000 || event.code === 1001) {
            console.log(`[Chart] ℹ️ Нормальное закрытие соединения`)
            return
          }
          
          reconnectAttempts++
          // Экспоненциальная задержка с максимумом 5 секунд
          const delay = Math.min(baseReconnectDelay * Math.pow(1.5, reconnectAttempts - 1), 5000)
          console.log(`[Chart] 🔄 Переподключение через ${delay}ms (попытка ${reconnectAttempts}/${maxReconnectAttempts})...`)
          
          if (reconnectAttempts < maxReconnectAttempts) {
            reconnectTimeout = setTimeout(connect, delay)
          } else {
            console.log(`[Chart] ❌ Максимум попыток переподключения достигнут!`)
          }
        }
      } catch (e) {
        console.error(`[Chart] ❌ Ошибка создания WebSocket:`, e)
        if (mounted) {
          reconnectAttempts++
          const delay = Math.min(baseReconnectDelay * Math.pow(1.5, reconnectAttempts - 1), 5000)
          reconnectTimeout = setTimeout(connect, delay)
        }
      }
    }
    
    connect()
    
    return () => {
      mounted = false
      if (reconnectTimeout) clearTimeout(reconnectTimeout)
      if (wsRef) {
        try { wsRef.close(1000, 'Component unmount') } catch (e) {}
      }
      wsConnectionRef.current = null
    }
  }, [symbol, exchange, interval, updateChartData])

  return (
    <div className="h-full w-full flex flex-col bg-[#131722] rounded-lg overflow-hidden">
      {/* Integrated Chart Header / Legend */}
      <div className="flex-shrink-0 flex items-center gap-4 px-4 py-2.5 border-b border-[#2A2E39] bg-[#1C1F2E]">
        {/* Symbol and Interval */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white tracking-wide">{symbol.replace('/', '')}</span>
          <span className="text-xs text-white/40 px-1.5 py-0.5 bg-white/5 rounded">{interval.toUpperCase()}</span>
        </div>
        
        <div className="w-px h-4 bg-white/10" />
        
        {/* OHLC Legend */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="text-white/40">O</span>
            <span className="text-white">{formatPrice(legendData.open)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-white/40">H</span>
            <span className="text-white">{formatPrice(legendData.high)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-white/40">L</span>
            <span className="text-white">{formatPrice(legendData.low)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-white/40">C</span>
            <span className={legendData.close >= legendData.open ? 'text-emerald-400' : 'text-rose-400'}>
              {formatPrice(legendData.close)}
            </span>
          </div>
        </div>
        
        {/* Chart Controls */}
        <div className="ml-auto flex items-center gap-1">
          {/* Chart Type Dropdown */}
          <div className="relative">
            <button 
              onClick={() => { setShowChartTypeMenu(!showChartTypeMenu); setShowIndicatorsMenu(false); setShowDrawingMenu(false) }} 
              className="p-1.5 hover:bg-white/10 rounded transition"
              title="Тип графика"
            >
              {chartType === 'candlestick' && <CandlestickChart className="w-4 h-4 text-white/60" />}
              {chartType === 'line' && <LineChart className="w-4 h-4 text-white/60" />}
              {chartType === 'area' && <AreaChart className="w-4 h-4 text-white/60" />}
              {chartType === 'bars' && <BarChart2 className="w-4 h-4 text-white/60" />}
            </button>
            {showChartTypeMenu && (
              <div className="absolute top-full right-0 mt-1 w-36 bg-[#1C1F2E] border border-[#2A2E39] rounded-lg z-50 shadow-xl">
                <div className="p-1">
                  <button 
                    onClick={() => { setChartType('candlestick'); setShowChartTypeMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      chartType === 'candlestick' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <CandlestickChart className="w-4 h-4" /> Свечи
                  </button>
                  <button 
                    onClick={() => { setChartType('line'); setShowChartTypeMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      chartType === 'line' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <LineChart className="w-4 h-4" /> Линия
                  </button>
                  <button 
                    onClick={() => { setChartType('area'); setShowChartTypeMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      chartType === 'area' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <AreaChart className="w-4 h-4" /> Область
                  </button>
                  <button 
                    onClick={() => { setChartType('bars'); setShowChartTypeMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      chartType === 'bars' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <BarChart2 className="w-4 h-4" /> Бары
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Drawing Tools Dropdown */}
          <div className="relative">
            <button 
              onClick={() => { setShowDrawingMenu(!showDrawingMenu); setShowIndicatorsMenu(false); setShowChartTypeMenu(false) }} 
              className={`p-1.5 rounded transition ${drawingTool !== 'cursor' ? 'bg-blue-500/20' : 'hover:bg-white/10'}`}
              title="Инструменты рисования"
            >
              <Pencil className={`w-4 h-4 ${drawingTool !== 'cursor' ? 'text-blue-400' : 'text-white/60'}`} />
            </button>
            {showDrawingMenu && (
              <div className="absolute top-full right-0 mt-1 w-40 bg-[#1C1F2E] border border-[#2A2E39] rounded-lg z-50 shadow-xl">
                <div className="p-1">
                  <button 
                    onClick={() => { setDrawingTool('cursor'); setShowDrawingMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      drawingTool === 'cursor' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <MousePointer className="w-4 h-4" /> Курсор
                  </button>
                  <button 
                    onClick={() => { setDrawingTool('hline'); setShowDrawingMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      drawingTool === 'hline' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <Minus className="w-4 h-4" /> Гориз. линия
                  </button>
                  <button 
                    onClick={() => { setDrawingTool('trendline'); setShowDrawingMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      drawingTool === 'trendline' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <TrendingFlat className="w-4 h-4" /> Линия тренда
                  </button>
                  <button 
                    onClick={() => { setDrawingTool('rectangle'); setShowDrawingMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      drawingTool === 'rectangle' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <Square className="w-4 h-4" /> Прямоугольник
                  </button>
                  <button 
                    onClick={() => { setDrawingTool('ray'); setShowDrawingMenu(false) }} 
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left text-xs rounded-md transition ${
                      drawingTool === 'ray' ? 'text-emerald-400 bg-emerald-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" /> Луч
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* Indicators Dropdown */}
          <div className="relative">
            <button 
              onClick={() => { setShowIndicatorsMenu(!showIndicatorsMenu); setShowChartTypeMenu(false); setShowDrawingMenu(false) }} 
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition ${
                showSMA || showEMA || showRSI || showMACD || showBB || showVWAP || showATR
                  ? 'bg-blue-500/20 text-blue-400' 
                  : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60'
              }`}
            >
              Индикаторы
            </button>
            {showIndicatorsMenu && (
              <div className="absolute top-full right-0 mt-1 w-48 bg-[#1C1F2E] border border-[#2A2E39] rounded-lg z-50 shadow-xl">
                <div className="p-1">
                  <div className="px-3 py-2 text-[10px] text-white/30 uppercase font-semibold border-b border-[#2A2E39] mb-1">
                    Трендовые
                  </div>
                  <button 
                    onClick={() => setShowSMA(!showSMA)} 
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-md transition ${
                      showSMA ? 'text-blue-400 bg-blue-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span>SMA (20)</span>
                    {showSMA && <span className="text-blue-400">✓</span>}
                  </button>
                  <button 
                    onClick={() => setShowEMA(!showEMA)} 
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-md transition ${
                      showEMA ? 'text-purple-400 bg-purple-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span>EMA (20)</span>
                    {showEMA && <span className="text-purple-400">✓</span>}
                  </button>
                  <button 
                    onClick={() => setShowVWAP(!showVWAP)} 
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-md transition ${
                      showVWAP ? 'text-cyan-400 bg-cyan-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span>VWAP</span>
                    {showVWAP && <span className="text-cyan-400">✓</span>}
                  </button>
                  <button 
                    onClick={() => setShowBB(!showBB)} 
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-md transition ${
                      showBB ? 'text-purple-400 bg-purple-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span>Bollinger Bands</span>
                    {showBB && <span className="text-purple-400">✓</span>}
                  </button>
                  
                  <div className="px-3 py-2 text-[10px] text-white/30 uppercase font-semibold border-b border-[#2A2E39] mt-2 mb-1">
                    Осцилляторы
                  </div>
                  <button 
                    onClick={() => setShowRSI(!showRSI)} 
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-md transition ${
                      showRSI ? 'text-amber-400 bg-amber-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span>RSI (14)</span>
                    {showRSI && <span className="text-amber-400">✓</span>}
                  </button>
                  <button 
                    onClick={() => setShowMACD(!showMACD)} 
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-md transition ${
                      showMACD ? 'text-orange-400 bg-orange-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span>MACD</span>
                    {showMACD && <span className="text-orange-400">✓</span>}
                  </button>
                  <button 
                    onClick={() => setShowATR(!showATR)} 
                    className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs rounded-md transition ${
                      showATR ? 'text-gray-400 bg-gray-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span>ATR (14)</span>
                    {showATR && <span className="text-gray-400">✓</span>}
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setShowSMA(!showSMA)} 
            className={`px-2.5 py-1 text-[11px] font-medium rounded transition ${
              showSMA 
                ? 'bg-blue-500/20 text-blue-400' 
                : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60'
            }`}
          >
            SMA
          </button>
          <button 
            onClick={() => setShowEMA(!showEMA)} 
            className={`px-2.5 py-1 text-[11px] font-medium rounded transition ${
              showEMA 
                ? 'bg-purple-500/20 text-purple-400' 
                : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60'
            }`}
          >
            EMA
          </button>
        </div>
      </div>
      
      {/* Chart Container */}
      <div ref={containerRef} className="flex-1 w-full min-h-[150px]" style={{ height: '100%' }}>
        {loading && (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
              <span className="text-xs text-white/40">Загрузка графика...</span>
            </div>
          </div>
        )}
        {error && !loading && (
          <div className="h-full flex items-center justify-center">
            <span className="text-xs text-rose-400">{error}</span>
          </div>
        )}
      </div>
    </div>
  )
})

// ============ ORDER BOOK WIDGET ============

const OrderBookWidget = memo(({ exchange, symbol }) => {
  const [orders, setOrders] = useState({ bids: [], asks: [] })
  const [loading, setLoading] = useState(true)
  const [grouping, setGrouping] = useState(1)
  const wsConnectionRef = useRef(null)
  const exchangeSymbol = symbol?.replace('/', '') || ''
  
  useEffect(() => {
    let mounted = true
    
    const fetchOrderBook = async () => {
      try {
        const res = await delayFetch(`/api/orderbook/${exchange}/${exchangeSymbol}?limit=20`)
        const data = await res.json()
        
        if (mounted && data?.bids && data?.asks) {
          // Handle both array format [[price, qty], ...] and object format [{price, amount}, ...]
          const parseOrders = (orders) => {
            if (!orders || orders.length === 0) return []
            // Check if it's array of arrays (old format) or array of objects (new format)
            if (Array.isArray(orders[0])) {
              // Array format: [[price, qty], [price, qty], ...]
              return orders.slice(0, 15).map(([price, qty]) => ({
                price: parseFloat(price),
                qty: parseFloat(qty)
              }))
            } else {
              // Object format: [{price, amount, total}, ...]
              return orders.slice(0, 15).map(o => ({
                price: parseFloat(o.price),
                qty: parseFloat(o.amount || o.qty || 0)
              }))
            }
          }
          
          const rawBids = parseOrders(data.bids)
          const rawAsks = parseOrders(data.asks)
          
          let bidTotal = 0
          const bids = rawBids.map(o => {
            bidTotal += o.qty
            return { price: o.price, qty: o.qty, total: bidTotal }
          })
          
          let askTotal = 0
          const asks = rawAsks.map(o => {
            askTotal += o.qty
            return { price: o.price, qty: o.qty, total: askTotal }
          })
          
          setOrders({ bids, asks })
        }
      } catch (e) {
        console.error('OrderBook error:', e)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    
    fetchOrderBook()
    
    // WebSocket connection
    const connectWebSocket = () => {
      try {
        const wsUrl = `/ws/orderbook/${exchange}/${exchangeSymbol}`
        wsConnectionRef.current = new WebSocket(wsUrl)
        
        wsConnectionRef.current.onmessage = (event) => {
          if (mounted) {
            try {
              const data = JSON.parse(event.data)
              // Handle both array format and object format from WebSocket
              if (data.bids && data.asks) {
                const parseOrders = (orders) => {
                  if (!orders || orders.length === 0) return []
                  if (Array.isArray(orders[0])) {
                    return orders.slice(0, 15).map(([price, qty]) => ({
                      price: parseFloat(price),
                      qty: parseFloat(qty)
                    }))
                  } else {
                    return orders.slice(0, 15).map(o => ({
                      price: parseFloat(o.price),
                      qty: parseFloat(o.amount || o.qty || 0)
                    }))
                  }
                }
                
                const rawBids = parseOrders(data.bids)
                const rawAsks = parseOrders(data.asks)
                
                let bidTotal = 0
                const bids = rawBids.map(o => {
                  bidTotal += o.qty
                  return { price: o.price, qty: o.qty, total: bidTotal }
                })
                
                let askTotal = 0
                const asks = rawAsks.map(o => {
                  askTotal += o.qty
                  return { price: o.price, qty: o.qty, total: askTotal }
                })
                
                setOrders({ bids, asks })
              }
            } catch (e) {}
          }
        }
        
        wsConnectionRef.current.onclose = () => {
          if (mounted) setTimeout(connectWebSocket, 3000)
        }
      } catch (e) {}
    }
    
    connectWebSocket()
    
    const interval = setInterval(fetchOrderBook, 2000)
    
    return () => { 
      mounted = false
      clearInterval(interval)
      if (wsConnectionRef.current) {
        try { wsConnectionRef.current.close() } catch (e) {}
      }
    }
  }, [exchange, exchangeSymbol, grouping])

  const maxTotal = useMemo(() => {
    const maxBid = orders.bids.length > 0 ? orders.bids[orders.bids.length - 1].total : 0
    const maxAsk = orders.asks.length > 0 ? orders.asks[orders.asks.length - 1].total : 0
    return Math.max(maxBid, maxAsk, 1)
  }, [orders])

  const spread = useMemo(() => {
    if (orders.asks[0] && orders.bids[0]) {
      return ((orders.asks[0].price - orders.bids[0].price) / orders.bids[0].price * 100).toFixed(3)
    }
    return null
  }, [orders])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#131722]">
        <Loader2 className="w-5 h-5 text-white/20 animate-spin" />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-[#131722] overflow-hidden">
      {/* Header with grouping */}
      <div className="px-3 py-2 border-b border-[#2A2E39] flex items-center justify-between">
        <span className="text-xs font-medium text-white/60 uppercase tracking-wide">Стакан</span>
        <div className="flex items-center gap-1">
          {[0.01, 0.1, 1, 10].map(g => (
            <button
              key={g}
              onClick={() => setGrouping(g)}
              className={`px-1.5 py-0.5 text-[10px] font-mono rounded transition ${
                grouping === g 
                  ? 'bg-emerald-500/20 text-emerald-400' 
                  : 'bg-white/5 text-white/40 hover:bg-white/10'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
      
      {/* Column headers */}
      <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] text-white/30 uppercase font-semibold">
        <span>Цена</span><span className="text-center">Кол-во</span><span className="text-right">Всего</span>
      </div>
      
      {/* Order book content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Asks (Sell orders) - reversed to show lowest ask at bottom */}
        <div className="flex-1 overflow-y-auto flex flex-col-reverse">
          {orders.asks.slice(0, 10).map((order, i) => (
            <div key={`ask-${i}`} className="grid grid-cols-3 px-3 py-1 text-[11px] font-mono relative border-b border-white/3 hover:bg-white/2">
              <div 
                className="absolute inset-0 bg-rose-500/10" 
                style={{ width: `${(order.total / maxTotal) * 100}%`, right: 0 }} 
              />
              <span className="relative font-semibold text-rose-400">{formatPrice(order.price, order.price < 1 ? 4 : 2)}</span>
              <span className="relative text-center text-white/50">{order.qty?.toFixed(4)}</span>
              <span className="relative text-right text-white/30">{order.total?.toFixed(2)}</span>
            </div>
          ))}
        </div>
        
        {/* Spread indicator */}
        <div className="px-3 py-2 bg-[#1C1F2E] border-y border-[#2A2E39]">
          <div className="flex items-center justify-center gap-3">
            <span className="text-xs font-mono font-bold text-white">
              {orders.asks[0] && orders.bids[0] 
                ? formatPrice((orders.asks[0].price + orders.bids[0].price) / 2)
                : '-.--'}
            </span>
            {spread && (
              <span className="text-[10px] text-white/30 px-1.5 py-0.5 bg-white/5 rounded">
                Спр: {spread}%
              </span>
            )}
          </div>
        </div>
        
        {/* Bids (Buy orders) */}
        <div className="flex-1 overflow-y-auto">
          {orders.bids.slice(0, 10).map((order, i) => (
            <div key={`bid-${i}`} className="grid grid-cols-3 px-3 py-1 text-[11px] font-mono relative border-b border-white/3 hover:bg-white/2">
              <div 
                className="absolute inset-0 bg-emerald-500/10" 
                style={{ width: `${(order.total / maxTotal) * 100}%`, left: 0 }} 
              />
              <span className="relative font-semibold text-emerald-400">{formatPrice(order.price, order.price < 1 ? 4 : 2)}</span>
              <span className="relative text-center text-white/50">{order.qty?.toFixed(4)}</span>
              <span className="relative text-right text-white/30">{order.total?.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})

// ============ TRADE HISTORY WIDGET ============

const TradeHistoryWidget = memo(({ exchange, symbol }) => {
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const exchangeSymbol = symbol?.replace('/', '') || ''
  const wsConnectionRef = useRef(null)
  
  useEffect(() => {
    let mounted = true
    let wsRef = null
    
    const fetchTrades = async () => {
      try {
        const url = `/api/trades/${exchange}/${exchangeSymbol}?limit=30`
        const res = await delayFetch(url)
        const data = await res.json()
        
        // Check for error in response
        if (data?.error) {
          console.error('[Trades] API Error:', data.error)
          setError(data.error)
          return
        }
        
        // Support multiple response formats: data.trades, data.data, or direct array
        let tradesArray = []
        if (Array.isArray(data)) {
          tradesArray = data
        } else if (Array.isArray(data?.trades)) {
          tradesArray = data.trades
        } else if (Array.isArray(data?.data)) {
          tradesArray = data.data
        }
        
        if (mounted && tradesArray.length > 0) {
          const formattedTrades = tradesArray.slice(0, 25).map(t => {
            // Handle different field names from various exchanges
            // CCXT returns: price, amount, side, timestamp, datetime
            const price = parseFloat(t.price ?? t.execPrice ?? t.p ?? 0)
            const amount = parseFloat(t.amount ?? t.execQty ?? t.qty ?? t.quantity ?? t.size ?? 0)
            const side = t.side || (price > 0 ? 'sell' : 'buy')
            const timestamp = t.timestamp || t.execTime || t.time || 0
            
            // Format datetime
            let timeStr = t.datetime
            if (!timeStr && timestamp) {
              timeStr = new Date(timestamp).toLocaleTimeString('ru-RU', { 
                hour: '2-digit', 
                minute: '2-digit', 
                second: '2-digit' 
              })
            }
            
            return {
              id: t.id || t.execId || t.tradeId || '',
              price,
              amount,
              side,
              timestamp,
              time: timeStr
            }
          })
          setTrades(formattedTrades)
          setError(null)
        }
      } catch (e) {
        console.error('[Trades] Error:', e)
        setError(e.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    
    fetchTrades()
    
    // WebSocket for real-time trades
    const connectWebSocket = () => {
      if (wsRef && wsRef.readyState === WebSocket.OPEN) {
        return
      }
      
      try {
        const wsUrl = `/ws/trades/${exchange}/${exchangeSymbol}`
        wsRef = new WebSocket(wsUrl)
        wsConnectionRef.current = wsRef
        
        wsRef.onopen = () => {
          console.log('[Trades WS] Connected')
        }
        
        wsRef.onmessage = (event) => {
          if (!mounted) return
          
          try {
            const data = JSON.parse(event.data)
            
            if (data.error) {
              console.error('[Trades WS] Error:', data.error)
              return
            }
            
            // Support both data.data and data.trades formats
            let newTrades = []
            if (Array.isArray(data.data)) {
              newTrades = data.data
            } else if (Array.isArray(data.trades)) {
              newTrades = data.trades
            } else if (Array.isArray(data)) {
              newTrades = data
            }
            
            if (newTrades.length > 0) {
              const formattedNewTrades = newTrades.slice(0, 10).map(t => {
                const price = parseFloat(t.price ?? t.execPrice ?? t.p ?? 0)
                const amount = parseFloat(t.amount ?? t.execQty ?? t.qty ?? t.quantity ?? t.size ?? 0)
                const timestamp = t.timestamp || t.execTime || t.time || 0
                let timeStr = t.datetime
                if (!timeStr && timestamp) {
                  timeStr = new Date(timestamp).toLocaleTimeString('ru-RU', { 
                    hour: '2-digit', 
                    minute: '2-digit', 
                    second: '2-digit' 
                  })
                }
                
                return {
                  id: t.id || t.execId || t.tradeId || '',
                  price,
                  amount,
                  side: t.side || 'sell',
                  timestamp,
                  time: timeStr
                }
              })
              setTrades(prev => [...formattedNewTrades, ...prev].slice(0, 25))
            }
          } catch (e) {
            console.error('[Trades WS] Parse error:', e)
          }
        }
        
        wsRef.onerror = (err) => {
          console.error('[Trades WS] Error:', err)
        }
        
        wsRef.onclose = () => {
          if (mounted) {
            setTimeout(connectWebSocket, 3000)
          }
        }
      } catch (e) {
        console.error('[Trades WS] Connection error:', e)
      }
    }
    
    connectWebSocket()
    
    const interval = setInterval(fetchTrades, 5000)
    
    return () => { 
      mounted = false
      clearInterval(interval)
      if (wsRef) {
        try { wsRef.close() } catch (e) {}
      }
    }
  }, [exchange, exchangeSymbol])
  
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#131722]">
        <Loader2 className="w-5 h-5 text-white/20 animate-spin" />
      </div>
    )
  }
  
  return (
    <div className="h-full flex flex-col bg-[#131722] overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#2A2E39] flex items-center justify-between">
        <span className="text-xs font-medium text-white/60 uppercase tracking-wide">Сделки</span>
        {error && <span className="text-[10px] text-rose-400">{error}</span>}
      </div>
      
      {/* Column headers */}
      <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] text-white/30 uppercase font-semibold">
        <span>Цена</span><span className="text-center">Кол-во</span><span className="text-right">Время</span>
      </div>
      
      {/* Trades list */}
      <div className="flex-1 overflow-y-auto">
        {trades.length > 0 ? trades.map((trade, i) => (
          <div 
            key={i} 
            className={`grid grid-cols-3 px-3 py-1.5 text-[11px] font-mono border-b border-white/3 hover:bg-white/5 transition-colors ${
              trade.side === 'buy' ? 'bg-emerald-500/3' : 'bg-rose-500/3'
            }`}
          >
            <span className={`font-semibold ${trade.side === 'buy' ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trade.price > 0 ? formatPrice(trade.price, trade.price < 1 ? 4 : 2) : '-.--'}
            </span>
            <span className="text-center text-white/50">{trade.amount > 0 ? trade.amount.toFixed(4) : '-.--'}</span>
            <span className="text-right text-white/40 text-[10px]">
              {trade.time || '-'}
            </span>
          </div>
        )) : (
          <div className="text-center py-8 text-xs text-white/20">Нет данных</div>
        )}
      </div>
    </div>
  )
})

// ============ MARKET STATS WIDGET ============

const MarketStatsWidget = memo(({ ticker }) => {
  const change = ticker?.change ?? 0
  
  return (
    <div className="h-full bg-[#131722] p-3 overflow-auto">
      <div className="grid grid-cols-2 gap-2">
        {/* Price Change */}
        <div className={`px-3 py-2.5 rounded-lg border ${
          change >= 0 
            ? 'bg-emerald-500/5 border-emerald-500/20' 
            : 'bg-rose-500/5 border-rose-500/20'
        }`}>
          <div className="flex items-center gap-1.5 mb-1">
            {change >= 0 
              ? <TrendingUp size={14} className="text-emerald-400" /> 
              : <TrendingDown size={14} className="text-rose-400" />
            }
            <span className="text-[10px] text-white/40 uppercase tracking-wide">Изменение</span>
          </div>
          <span className={`text-sm font-mono font-bold ${
            change >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {formatPercent(change)}
          </span>
        </div>
        
        {/* 24h High */}
        <div className="px-3 py-2.5 rounded-lg border bg-blue-500/5 border-blue-500/20">
          <span className="text-[10px] text-white/40 uppercase tracking-wide block mb-1">High 24ч</span>
          <span className="text-sm font-mono text-white">{formatPrice(ticker?.high)}</span>
        </div>
        
        {/* 24h Low */}
        <div className="px-3 py-2.5 rounded-lg border bg-purple-500/5 border-purple-500/20">
          <span className="text-[10px] text-white/40 uppercase tracking-wide block mb-1">Low 24ч</span>
          <span className="text-sm font-mono text-white">{formatPrice(ticker?.low)}</span>
        </div>
        
        {/* 24h Volume */}
        <div className="px-3 py-2.5 rounded-lg border bg-orange-500/5 border-orange-500/20">
          <span className="text-[10px] text-white/40 uppercase tracking-wide block mb-1">Объём</span>
          <span className="text-sm font-mono text-white">{formatVolume(ticker?.volume)}</span>
        </div>
      </div>
    </div>
  )
})

// ============ PRICE TICKER WIDGET ============

const PriceTickerWidget = ({ symbol, exchange, onPriceUpdate }) => {
  const [currentPrice, setCurrentPrice] = useState(0)
  const [ticker, setTicker] = useState({ change: 0, high: 0, low: 0, volume: 0 })
  const wsConnectionRef = useRef(null)
  
  useEffect(() => {
    let mounted = true
    
    const connectWebSocket = () => {
      try {
        const sym = symbol.replace('/', '')
        const wsUrl = `/ws/ticker/${exchange}/${sym}`
        wsConnectionRef.current = new WebSocket(wsUrl)
        
        wsConnectionRef.current.onmessage = (event) => {
          if (mounted) {
            try {
              const data = JSON.parse(event.data)
              if (data.type === 'ticker' && data.last) {
                setCurrentPrice(data.last)
                if (data.priceChangePercent !== undefined) {
                  setTicker(prev => ({
                    ...prev,
                    change: data.priceChangePercent || 0
                  }))
                }
                // Callback for header
                if (onPriceUpdate) {
                  onPriceUpdate({
                    price: data.last,
                    change: data.priceChangePercent || data.priceChange || 0,
                    high: data.high24h || data.high || 0,
                    low: data.low24h || data.low || 0,
                    volume: data.volume || 0
                  })
                }
              }
            } catch (e) {}
          }
        }
        
        wsConnectionRef.current.onerror = () => {}
        
        wsConnectionRef.current.onclose = () => {
          if (mounted) {
            setTimeout(connectWebSocket, 3000)
          }
        }
      } catch (e) {}
    }
    
    connectWebSocket()
    
    // Fallback polling
    const fetchTickerFallback = async () => {
      if (!wsConnectionRef.current || wsConnectionRef.current.readyState !== WebSocket.OPEN) {
        try {
          const sym = symbol.replace('/', '')
          const res = await delayFetch(`/api/price-fast/${exchange}/${sym}`)
          const data = await res.json()
          
          if (mounted && data?.lastPrice) {
            setCurrentPrice(data.lastPrice)
            setTicker({
              change: data.priceChangePercent || data.priceChange || 0,
              high: data.high24h || data.high || 0,
              low: data.low24h || data.low || 0,
              volume: data.volume || 0
            })
            if (onPriceUpdate) {
              onPriceUpdate({
                price: data.lastPrice,
                change: data.priceChangePercent || data.priceChange || 0,
                high: data.high24h || data.high || 0,
                low: data.low24h || data.low || 0,
                volume: data.volume || 0
              })
            }
          }
        } catch (e) {}
      }
    }
    
    const interval = setInterval(fetchTickerFallback, 5000)
    
    return () => { 
      mounted = false
      if (interval) clearInterval(interval)
      if (wsConnectionRef.current) {
        try { wsConnectionRef.current.close() } catch (e) {}
      }
    }
  }, [symbol, exchange, onPriceUpdate])
  
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-baseline gap-2">
        <span className="text-lg font-mono font-bold text-white">{formatPrice(currentPrice)}</span>
        <span className={`text-xs font-mono font-semibold ${ticker.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          {formatPercent(ticker.change)}
        </span>
      </div>
    </div>
  )
}

// ============ USER BALANCE WIDGET ============

const UserBalanceWidget = ({ apiConnections, exchange }) => {
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    const apiKey = apiConnections?.[exchange]?.apiKey
    const secretKey = apiConnections?.[exchange]?.secretKey
    const connected = apiConnections?.[exchange]?.connected
    
    if (!connected || !apiKey || !secretKey) {
      setBalance(null)
      setLoading(false)
      return
    }
    
    const fetchBalance = async () => {
      try {
        const res = await delayFetch(`/api/balance/${exchange}?api_key=${apiKey}&secret_key=${secretKey}`)
        const data = await res.json()
        
        if (data?.balances) {
          let usdtBalance = 0
          for (const [coin, bal] of Object.entries(data.balances)) {
            if (coin.toUpperCase() === 'USDT' && bal?.total) {
              usdtBalance = bal.total
              break
            }
          }
          setBalance(usdtBalance)
        }
      } catch (e) {
        console.error('Balance error:', e)
      } finally {
        setLoading(false)
      }
    }
    
    fetchBalance()
    const interval = setInterval(fetchBalance, 10000)
    
    return () => clearInterval(interval)
  }, [apiConnections?.[exchange], exchange])
  
  return (
    <div className="flex items-center">
      {loading ? (
        <div className="h-6 w-24 bg-white/5 animate-pulse rounded" />
      ) : (
        <div className="flex flex-col">
          <span className="text-[10px] text-white/40 uppercase tracking-wide">Баланс USDT</span>
          <span className="text-sm font-mono font-bold text-emerald-400">
            {balance === null ? '—' : formatPrice(balance, 2)}
          </span>
        </div>
      )}
    </div>
  )
}

// ============ MAIN COMPONENT ============

const TradeTerminal = () => {
  const { apiConnections, connectApi, disconnectApi } = useApi()
  
  const [showConnectionForm, setShowConnectionForm] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionError, setConnectionError] = useState('')
  
  const [symbol, setSymbol] = useState('BTC/USDT')
  const [timeInterval, setTimeInterval] = useState('1h')
  const [exchange, setExchange] = useState('bybit')
  const [marketData, setMarketData] = useState({ price: 0, change: 0, high: 0, low: 0, volume: 0 })
  const [showSymbolMenu, setShowSymbolMenu] = useState(false)
  const [showIntervalMenu, setShowIntervalMenu] = useState(false)
  
  const symbols = ['BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'XRP/USDT', 'SOL/USDT', 'DOGE/USDT', 'ADA/USDT', 'AVAX/USDT']
  const intervals = [
    { value: '1m', label: '1м' },
    { value: '5m', label: '5м' },
    { value: '15m', label: '15м' },
    { value: '1h', label: '1ч' },
    { value: '4h', label: '4ч' },
    { value: '1d', label: '1д' }
  ]
  
  const hasActiveConnection = useMemo(() => {
    return Object.values(apiConnections).some(conn => conn?.connected)
  }, [apiConnections])
  
  useEffect(() => {
    const connected = Object.keys(apiConnections).find(key => apiConnections[key]?.connected)
    if (connected) setExchange(connected)
  }, [apiConnections])

  const handleConnectApi = async (exchangeKey, apiKey, secretKey) => {
    setIsConnecting(true)
    setConnectionError('')
    
    const result = await connectApi(exchangeKey, apiKey, secretKey)
    
    if (result.success) {
      setExchange(exchangeKey)
      setShowConnectionForm(false)
    } else {
      setConnectionError(result.error || 'Ошибка подключения')
    }
    
    setIsConnecting(false)
  }
  
  const handleDisconnect = (exchangeKey) => {
    disconnectApi(exchangeKey)
  }
  
  const handlePriceUpdate = useCallback((data) => {
    setMarketData(prev => ({ ...prev, ...data }))
  }, [])

  const showChart = hasActiveConnection && !showConnectionForm

  return (
    <div className="h-full bg-[#131722] flex flex-col overflow-hidden">
      {/* Professional Header */}
      <header className="flex-shrink-0 flex items-center gap-4 px-4 py-2.5 bg-[#1C1F2E] border-b border-[#2A2E39]">
        {showChart && (
          <>
            {/* Left Section - Symbol & Price */}
            <div className="flex items-center gap-4">
              {/* Symbol Selector */}
              <div className="relative">
                <button 
                  onClick={() => setShowSymbolMenu(!showSymbolMenu)} 
                  className="flex items-center gap-2 px-3 py-1.5 bg-[#2A2E39] hover:bg-[#363A45] rounded-lg transition"
                >
                  <Star size={14} className="text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-semibold text-white">{symbol}</span>
                  <ChevronDown size={14} className="text-white/40" />
                </button>
                {showSymbolMenu && (
                  <div className="absolute top-full left-0 mt-1 w-44 bg-[#1C1F2E] border border-[#2A2E39] rounded-lg z-50 shadow-xl">
                    <div className="p-1">
                      {symbols.map(s => (
                        <button 
                          key={s} 
                          onClick={() => { setSymbol(s); setShowSymbolMenu(false) }} 
                          className={`w-full px-3 py-2 text-left text-sm font-mono rounded-md transition ${
                            s === symbol 
                              ? 'text-emerald-400 bg-emerald-500/10' 
                              : 'text-white/70 hover:bg-white/5'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Price Display */}
              <PriceTickerWidget 
                symbol={symbol} 
                exchange={exchange} 
                onPriceUpdate={handlePriceUpdate}
              />
            </div>
            
            {/* Center Section - Market Stats */}
            <div className="flex items-center gap-4 ml-4">
              <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded">
                <span className="text-[10px] text-white/40 uppercase">High 24ч</span>
                <span className="text-xs font-mono text-white">{formatPrice(marketData.high)}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded">
                <span className="text-[10px] text-white/40 uppercase">Low 24ч</span>
                <span className="text-xs font-mono text-white">{formatPrice(marketData.low)}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded">
                <span className="text-[10px] text-white/40 uppercase">Объём</span>
                <span className="text-xs font-mono text-white">{formatVolume(marketData.volume)}</span>
              </div>
            </div>
            
            {/* Right Section - Exchange & Controls */}
            <div className="ml-auto flex items-center gap-3">
              {/* Interval Selector */}
              <div className="flex items-center gap-0.5 bg-[#2A2E39] rounded-lg p-0.5">
                {intervals.map(i => (
                  <button
                    key={i.value}
                    onClick={() => setTimeInterval(i.value)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition ${
                      timeInterval === i.value
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'text-white/40 hover:text-white/70'
                    }`}
                  >
                    {i.label}
                  </button>
                ))}
              </div>
              
              {/* Connection Status */}
              <ConnectionStatusWidget 
                connections={apiConnections} 
                onDisconnect={handleDisconnect} 
                onChangeExchange={() => setShowConnectionForm(true)} 
              />
            </div>
          </>
        )}
        
        {!showChart && (
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <span className="text-white font-semibold">WEXYLO CRYPTO</span>
          </div>
        )}
      </header>
      
      {/* Content Area */}
      {showConnectionForm ? (
        <ApiConnectionForm onConnect={handleConnectApi} onCancel={() => setShowConnectionForm(false)} isConnecting={isConnecting} error={connectionError} />
      ) : !hasActiveConnection ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-2xl mb-6">
              <Zap className="w-10 h-10 text-emerald-400" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">WEXYLO CRYPTO</h1>
            <p className="text-white/50 mb-8">Профессиональный торговый терминал. Подключите API для начала работы.</p>
            
            <div className="grid grid-cols-2 gap-3 mb-8">
              {Object.entries(SUPPORTED_EXCHANGES).slice(0, 4).map(([key, ex]) => (
                <div key={key} className="flex items-center gap-2 p-3 bg-white/5 rounded-xl">
                  <span className="text-xl">{ex.logo}</span>
                  <span className="text-white text-sm">{ex.name}</span>
                </div>
              ))}
            </div>
            
            <button 
              onClick={() => setShowConnectionForm(true)} 
              className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition flex items-center gap-2 mx-auto"
            >
              <Link2 className="w-5 h-5" />Подключить API
            </button>
            <p className="text-xs text-white/30 mt-4">Ключи хранятся локально</p>
          </div>
        </div>
      ) : (
        // Professional Layout using Flexbox
        <div className="flex-1 flex overflow-hidden p-2 gap-2">
          {/* Left Section - Chart (Main Content) */}
          <div className="flex-1 min-w-0">
            <WidgetContainer 
              title="График" 
              className="h-full"
              headerClassName="cursor-default"
            >
              <TradingChartWidget 
                symbol={symbol} 
                exchange={exchange} 
                interval={timeInterval} 
              />
            </WidgetContainer>
          </div>
          
          {/* Right Section - Order Book & Trades */}
          <div className="w-[320px] flex-shrink-0 flex flex-col gap-2">
            {/* Order Book */}
            <div className="flex-1 min-h-0">
              <WidgetContainer 
                title="Стакан" 
                className="h-full"
                headerClassName="cursor-default"
              >
                <OrderBookWidget 
                  exchange={exchange} 
                  symbol={symbol} 
                />
              </WidgetContainer>
            </div>
            
            {/* Trade History */}
            <div className="h-[280px] flex-shrink-0">
              <WidgetContainer 
                title="Сделки" 
                className="h-full"
                headerClassName="cursor-default"
              >
                <TradeHistoryWidget 
                  exchange={exchange} 
                  symbol={symbol} 
                />
              </WidgetContainer>
            </div>
            
            {/* Market Stats */}
            <div className="h-[180px] flex-shrink-0">
              <WidgetContainer 
                title="Статистика" 
                className="h-full"
                headerClassName="cursor-default"
              >
                <MarketStatsWidget ticker={marketData} />
              </WidgetContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ============ CONNECTION STATUS WIDGET ============

const ConnectionStatusWidget = ({ connections, onDisconnect, onChangeExchange }) => {
  const [showMenu, setShowMenu] = useState(false)
  
  const connectedExchanges = Object.entries(connections).filter(([_, conn]) => conn?.connected)
  const currentExchange = connectedExchanges[0]?.[0]
  const exchangeInfo = currentExchange ? SUPPORTED_EXCHANGES[currentExchange] : null

  if (connectedExchanges.length === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 rounded-lg">
        <WifiOff className="w-4 h-4 text-rose-400" />
        <span className="text-xs text-rose-400">API не подключен</span>
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/20 transition"
      >
        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
        <span className="text-xs text-emerald-400">{exchangeInfo?.logo} {exchangeInfo?.name}</span>
        <ChevronDown className={`w-3 h-3 text-white/40 ${showMenu ? 'rotate-180' : ''}`} />
      </button>

      {showMenu && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-[#1C1F2E] border border-[#2A2E39] rounded-xl z-50 shadow-xl">
          <div className="p-3 border-b border-[#2A2E39]">
            {connectedExchanges.map(([key]) => (
              <div key={key} className="flex items-center gap-2 py-1">
                <span className="text-lg">{SUPPORTED_EXCHANGES[key]?.logo}</span>
                <span className="text-sm text-white">{SUPPORTED_EXCHANGES[key]?.name}</span>
              </div>
            ))}
          </div>
          <div className="p-2">
            <button 
              onClick={() => { onChangeExchange(); setShowMenu(false) }} 
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition"
            >
              <Globe className="w-4 h-4" />Сменить биржу
            </button>
            <button 
              onClick={() => { onDisconnect(currentExchange); setShowMenu(false) }} 
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
            >
              <Link2Off className="w-4 h-4" />Отключить
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ============ API CONNECTION FORM ============

const ApiConnectionForm = ({ onConnect, onCancel, isConnecting, error }) => {
  const [selectedExchange, setSelectedExchange] = useState(null)
  const [apiKey, setApiKey] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [showSecret, setShowSecret] = useState(false)
  const [formError, setFormError] = useState('')
  const [showInstructions, setShowInstructions] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    
    if (!selectedExchange) {
      setFormError('Выберите биржу')
      return
    }
    if (!apiKey.trim()) {
      setFormError('Введите API Key')
      return
    }
    if (!secretKey.trim()) {
      setFormError('Введите Secret Key')
      return
    }
    
    onConnect(selectedExchange, apiKey.trim(), secretKey.trim())
  }

  const exchange = selectedExchange ? SUPPORTED_EXCHANGES[selectedExchange] : null

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-[#131722] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-2xl mb-4">
            <Link2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Подключение API</h1>
          <p className="text-white/50 text-sm max-w-md mx-auto">
            Для работы терминала подключите API-ключ биржи
          </p>
        </div>

        <div className="mb-6">
          <label className="text-xs text-white/40 uppercase tracking-wider mb-3 block">Выберите биржу</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(SUPPORTED_EXCHANGES).map(([key, ex]) => (
              <motion.button
                key={key}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedExchange(key)}
                className={`p-4 rounded-xl border transition-all text-left ${
                  selectedExchange === key 
                    ? 'border-emerald-500/50 bg-emerald-500/10' 
                    : 'border-[#2A2E39] bg-[#1C1F2E] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{ex.logo}</span>
                  <span className="text-white font-medium">{ex.name}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {exchange && (
          <div className="mb-6">
            <button
              onClick={() => setShowInstructions(!showInstructions)}
              className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition"
            >
              <ChevronRight className={`w-4 h-4 transition-transform ${showInstructions ? 'rotate-90' : ''}`} />
              Как получить API для {exchange.name}?
            </button>
            
            {showInstructions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl"
              >
                <ol className="space-y-2">
                  {exchange.instructions.map((instruction, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-white/70">
                      <span className="flex-shrink-0 w-5 h-5 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 text-xs">
                        {i + 1}
                      </span>
                      {instruction}
                    </li>
                  ))}
                </ol>
                <a href={exchange.apiDocs} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs text-blue-400">
                  Документация <ExternalLink className="w-3 h-3" />
                </a>
              </motion.div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">API Key</label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Введите API Key"
              className="w-full px-4 py-3 bg-[#1C1F2E] border border-[#2A2E39] rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">Secret Key</label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="Введите Secret Key"
                className="w-full px-4 py-3 pr-12 bg-[#1C1F2E] border border-[#2A2E39] rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50"
              />
              <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60">
                {showSecret ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <Lock className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-white/60">
              <span className="text-amber-400 font-medium">Безопасность:</span> Ключи хранятся локально. Используйте права только на чтение и торговлю.
            </div>
          </div>

          {(error || formError) && (
            <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm">
              {error || formError}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onCancel} className="flex-1 py-3 px-4 bg-[#1C1F2E] hover:bg-[#2A2E39] text-white/60 rounded-xl transition">
              Отмена
            </button>
            <button type="submit" disabled={isConnecting} className="flex-1 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2">
              {isConnecting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Link2 className="w-5 h-5" />}
              Подключить
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  )
}

// ============ WRAPPER ============

export default function TradeTerminalWrapper() {
  return (
    <ErrorBoundary>
      <TradeTerminal />
    </ErrorBoundary>
  )
}
 
import { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/layout/Header'
import Glavnaya from './pages/Glavnaya'
import Profile from './pages/Profile'
import TradeTerminal from './pages/TradeTerminal'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'
import Maintenance from './pages/Maintenance'
import { usePerformanceLogger } from './hooks/useNavigationLogger'
import { delayFetch } from './utils/delayFetch'

// Режим обслуживания (установите true для показа страницы техработ)
const MAINTENANCE_MODE = false

// Context для управления темой и API
export const ThemeContext = createContext()
export const ApiContext = createContext()
export const LanguageContext = createContext()

// Хуки для использования контекстов
export const useTheme = () => useContext(ThemeContext)
export const useApi = () => useContext(ApiContext)
export const useLanguage = () => useContext(LanguageContext)

// ============================================
// Слой абстракции для работы с localStorage
// ============================================

const STORAGE_KEYS = {
  LANGUAGE: 'wexylo-language',
  API_CONNECTIONS: 'wexylo-api-connections',
  BALANCES: 'wexylo-balances',
}

// Базовые функции работы с хранилищем
const storage = {
  get: (key) => {
    try {
      const data = localStorage.getItem(key)
      if (!data) return null
      const parsed = JSON.parse(data)
      // *** FIX: Защита от сохранённых Promise ***
      if (parsed && typeof parsed === 'object' && parsed.toString().includes('Promise')) {
        console.error(`Обнаружен Promise в localStorage[${key}], очищаем`)
        localStorage.removeItem(key)
        return null
      }
      return parsed
    } catch (error) {
      console.error(`Ошибка чтения localStorage[${key}]:`, error)
      return null
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`Ошибка записи localStorage[${key}]:`, error)
      return false
    }
  },
  remove: (key) => {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error(`Ошибка удаления localStorage[${key}]:`, error)
      return false
    }
  }
}

// Специализированные функции для API подключений
export const apiStorage = {
  getConnections: () => {
    const stored = storage.get(STORAGE_KEYS.API_CONNECTIONS)
    const defaultConnections = {
      bybit: { connected: false, validated: false, apiKey: '', secretKey: '' },
      bingx: { connected: false, validated: false, apiKey: '', secretKey: '' },
      bitget: { connected: false, validated: false, apiKey: '', secretKey: '' },
      binance: { connected: false, validated: false, apiKey: '', secretKey: '' }
    }
    return (stored && typeof stored === 'object' && !Array.isArray(stored)) ? stored : defaultConnections
  },
  setConnections: (connections) => {
    if (connections && typeof connections.then === 'function') {
      console.error('Попытка сохранить Promise в API_CONNECTIONS!')
      return false
    }
    return storage.set(STORAGE_KEYS.API_CONNECTIONS, connections)
  },
  updateConnection: (exchange, data) => {
    const connections = apiStorage.getConnections()
    connections[exchange] = { ...connections[exchange], ...data }
    return apiStorage.setConnections(connections)
  },
  removeConnection: (exchange) => {
    return apiStorage.updateConnection(exchange, {
      connected: false,
      validated: false,
      apiKey: '',
      secretKey: ''
    })
  },
  getBalances: () => storage.get(STORAGE_KEYS.BALANCES) || {},
  setBalances: (balances) => {
    if (balances && typeof balances.then === 'function') {
      console.error('Попытка сохранить Promise в BALANCES!')
      return false
    }
    return storage.set(STORAGE_KEYS.BALANCES, balances)
  },
  clearAll: () => {
    storage.remove(STORAGE_KEYS.API_CONNECTIONS)
    storage.remove(STORAGE_KEYS.BALANCES)
  }
}

// Переводы
const translations = {
  ru: {
    home: 'Главная',
    profile: 'Профиль',
    trade: 'Торговля',
    settings: 'Настройки',
    heroTitle: 'Профессиональный торговый терминал',
    heroSubtitle: 'Торгуйте криптовалютой с максимальной эффективностью',
    startTrading: 'Начать торговать',
    features: {
      title: 'Почему WEXYLO CRYPTO?',
      realtime: { title: 'Данные в реальном времени', desc: 'Мгновенные обновления цен и стакана с минимальной задержкой' },
      multiExchange: { title: 'Мульти-биржевая торговля', desc: 'Подключение к Bybit, Binance, BingX, Bitget в одном интерфейсе' },
      security: { title: 'Безопасность', desc: 'Ваши API ключи хранятся локально и никогда не покидают ваше устройство' },
      analytics: { title: 'Продвинутая аналитика', desc: 'Профессиональные графики и индикаторы от TradingView' }
    },
    balance: 'Баланс',
    connectApi: 'Подключить API',
    apiConnected: 'API подключен',
    apiNotConnected: 'API не подключен',
    enterApiKey: 'Введите API Key',
    enterSecretKey: 'Введите Secret Key',
    validate: 'Проверить',
    disconnect: 'Отключить',
    theme: 'Тема',
    darkTheme: 'Тёмная',
    lightTheme: 'Светлая',
    language: 'Язык',
    faq: {
      title: 'Часто задаваемые вопросы',
      q1: 'Как подключить API ключ?',
      a1: 'Перейдите в раздел Профиль, выберите биржу и введите ваши API Key и Secret Key.',
      q2: 'Безопасно ли использовать WEXYLO CRYPTO?',
      a2: 'Да, все API ключи хранятся только на вашем устройстве.',
      q3: 'Какие биржи поддерживаются?',
      a3: 'Bybit, Binance, BingX и Bitget.',
      q4: 'Есть ли комиссии за использование?',
      a4: 'Нет, использование терминала бесплатно.'
    }
  },
  en: {
    home: 'Home',
    profile: 'Profile',
    trade: 'Trade',
    settings: 'Settings',
    heroTitle: 'Professional Trading Terminal',
    heroSubtitle: 'Trade cryptocurrency with maximum efficiency',
    startTrading: 'Start Trading',
    features: {
      title: 'Why WEXYLO CRYPTO?',
      realtime: { title: 'Real-time Data', desc: 'Instant price and orderbook updates' },
      multiExchange: { title: 'Multi-exchange Trading', desc: 'Connect to Bybit, Binance, BingX, Bitget' },
      security: { title: 'Security', desc: 'Your API keys are stored locally' },
      analytics: { title: 'Advanced Analytics', desc: 'Professional charts from TradingView' }
    },
    balance: 'Balance',
    connectApi: 'Connect API',
    apiConnected: 'API Connected',
    apiNotConnected: 'API Not Connected',
    enterApiKey: 'Enter API Key',
    enterSecretKey: 'Enter Secret Key',
    validate: 'Validate',
    disconnect: 'Disconnect',
    theme: 'Theme',
    darkTheme: 'Dark',
    lightTheme: 'Light',
    language: 'Language',
    faq: {
      title: 'Frequently Asked Questions',
      q1: 'How to connect API key?',
      a1: 'Go to Profile section and enter your API Key and Secret Key.',
      q2: 'Is WEXYLO CRYPTO safe?',
      a2: 'Yes, all API keys are stored only on your device.',
      q3: 'Which exchanges are supported?',
      a3: 'Bybit, Binance, BingX and Bitget.',
      q4: 'Are there any fees?',
      a4: 'No, using the terminal is completely free.'
    }
  }
}

function App() {
  usePerformanceLogger()

  const [isDark, setIsDark] = useState(true)
  const [language, setLanguage] = useState(() => storage.get(STORAGE_KEYS.LANGUAGE) || 'ru')
  
  // *** FIX: Centralized loading state ***
  const [isInitializing, setIsInitializing] = useState(true)

  const [apiConnections, _setApiConnections] = useState(() => apiStorage.getConnections())
  const [balances, _setBalances] = useState(() => apiStorage.getBalances())

  // Защита: не позволять сохранять Promise в state
  const setApiConnections = (val) => {
    if (val && typeof val.then === 'function') {
      console.error('Попытка сохранить Promise в apiConnections!')
      return
    }
    _setApiConnections(val)
  }
  const setBalances = (val) => {
    if (val && typeof val.then === 'function') {
      console.error('Попытка сохранить Promise в balances!')
      return
    }
    _setBalances(val)
  }

  const t = translations[language] || translations.ru;

  useEffect(() => {
    storage.set(STORAGE_KEYS.LANGUAGE, language)
  }, [language])

  useEffect(() => {
    apiStorage.setConnections(apiConnections)
  }, [apiConnections])

  useEffect(() => {
    apiStorage.setBalances(balances)
  }, [balances])

  const fetchBalance = useCallback(async (exchange, apiKey, secretKey) => {
    try {
      const response = await delayFetch('/api/balance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exchange, apiKey, secretKey })
      })
      if (response.ok) {
        const data = await response.json()
        return { success: true, balances: data.balances }
      }
      const errorData = await response.json().catch(() => ({}))
      return { success: false, error: errorData.detail || 'Ошибка запроса баланса' }
    } catch (error) {
      console.error(`Ошибка запроса баланса для ${exchange}:`, error)
      return { success: false, error: 'Бэкенд недоступен' }
    }
  }, [])

  const fetchAllBalances = useCallback(async (connections) => {
    const newBalances = {}
    for (const [exchange, conn] of Object.entries(connections)) {
      if (conn.connected && conn.validated && conn.apiKey && conn.secretKey) {
        const result = await fetchBalance(exchange, conn.apiKey, conn.secretKey)
        if (result.success && result.balances) {
          newBalances[exchange] = {
            BTC: typeof result.balances.BTC?.total === 'number' ? result.balances.BTC.total : 0,
            USDT: typeof result.balances.USDT?.total === 'number' ? result.balances.USDT.total : 0,
            ETH: typeof result.balances.ETH?.total === 'number' ? result.balances.ETH.total : 0,
          }
        } else {
          newBalances[exchange] = { BTC: null, USDT: null, ETH: null }
        }
      }
    }
    return newBalances
  }, [fetchBalance])

  // *** FIX: Manage isInitializing state during session restoration ***
  // Отключено автоматическое восстановление сессии, чтобы исключить любые Promise в рендере
  useEffect(() => {
    setIsInitializing(false)
  }, [])

  // Функция для подключения API - возвращает результат, а не меняет state напрямую
  const connectApi = useCallback(async (exchange, apiKey, secretKey) => {
    try {
      const response = await delayFetch('/api/validate-api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exchange, apiKey, secretKey })
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return { success: false, error: errorData.detail || 'Ошибка запроса' }
      }
      
      const data = await response.json()
      
      if (data.valid || data.success) {
        // Обновляем state через функцию, чтобы избежать race conditions
        setApiConnections(prev => ({
          ...prev,
          [exchange]: { connected: true, validated: true, apiKey, secretKey }
        }))
        return { success: true, message: 'API подключен успешно' }
      } else {
        return { success: false, error: data.detail || 'Неверные ключи API' }
      }
    } catch (error) {
      console.error('Ошибка подключения API:', error)
      return { success: false, error: 'Ошибка соединения с сервером' }
    }
  }, [])

  // Функция для отключения API
  const disconnectApi = useCallback((exchange) => {
    setApiConnections(prev => {
      const newConnections = { ...prev }
      if (newConnections[exchange]) {
        newConnections[exchange] = { connected: false, validated: false, apiKey: '', secretKey: '' }
      }
      return newConnections
    })
  }, [])

  const hasAnyConnection = Object.values(apiConnections).some(conn => conn.connected && conn.validated)

  // Функция для обновления балансов
  const refreshBalances = useCallback(async () => {
    if (!hasAnyConnection) return null
    
    const newBalances = {}
    for (const [exchange, conn] of Object.entries(apiConnections)) {
      if (conn.connected && conn.validated && conn.apiKey && conn.secretKey) {
        try {
          const result = await fetchBalance(exchange, conn.apiKey, conn.secretKey)
          if (result.success && result.balances) {
            newBalances[exchange] = result.balances
          }
        } catch (e) {
          console.error(`Ошибка получения баланса для ${exchange}:`, e)
        }
      }
    }
    
    if (Object.keys(newBalances).length > 0) {
      setBalances(newBalances)
    }
    
    return newBalances
  }, [apiConnections, hasAnyConnection, fetchBalance])

  if (MAINTENANCE_MODE) {
    return <Maintenance />;
  }
  
  const apiContextValue = {
    apiConnections,
    connectApi,
    disconnectApi,
    balances,
    setBalances,
    hasAnyConnection,
    refreshBalances,
    isInitializing, // Pass state to consumers
  }

  return (
    <ThemeContext.Provider value={{ isDark, setIsDark }}>
      <LanguageContext.Provider value={{ language, setLanguage, t }}>
        <ApiContext.Provider value={apiContextValue}>
          <div className="h-screen w-screen overflow-hidden flex flex-col">
            <div className="fixed inset-0 bg-noise pointer-events-none opacity-50 z-0" />
            <Header />
            <main className="flex-1 overflow-hidden pt-16 md:pt-20">
              <Routes>
                <Route path="/" element={<Glavnaya />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/trade" element={<TradeTerminal />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </ApiContext.Provider>
      </LanguageContext.Provider>
    </ThemeContext.Provider>
  )
}

export default App;

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Key, 
  Eye, 
  EyeOff, 
  AlertCircle,
  Bitcoin,
  DollarSign,
  Coins,
  Unlink,
  Shield,
  Zap,
  Link2,
  RefreshCw
} from 'lucide-react'
import { useLanguage, useApi } from '../App'
import GlassCard, { Button, StatusDot } from '../components/ui/GlassCard'
import { SkeletonProfile, SkeletonCard } from '../components/ui/Skeleton'
import AnimatedBackground from '../components/ui/AnimatedBackground'

// Анимации
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
}

// Компонент карточки баланса
const BalanceCard = ({ icon: Icon, name, balance, symbol, isBlurred, delay }) => {
  const { t: tRaw } = useLanguage()
  // Защита: убедимся, что t это объект
  const t = (tRaw && typeof tRaw === 'object' && !Array.isArray(tRaw)) ? tRaw : { balance: 'Balance', apiNotConnected: 'API Not Connected' }
  
  // Курсы обмена для расчета USD стоимости
  const exchangeRates = {
    'BTC': 42000,    // Примерная цена BTC
    'ETH': 3500,     // Примерная цена ETH
    'USDT': 1,       // USDT = USD (стейблкоин)
  }
  
  // Получаем курс для текущей монеты
  const rate = exchangeRates[symbol] || 1

  // Защитная проверка: убедимся, что balance это число
  const safeBalance = (typeof balance === 'number' && !isNaN(balance)) ? balance : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay }}
    >
      <GlassCard className="p-5 h-full" hover={false}>
        <div className="relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div className={`
              w-10 h-10 rounded-xl
              bg-white/[0.03]
              border border-white/[0.08]
              flex items-center justify-center
            `}>
              <Icon size={20} strokeWidth={1.5} className="text-white/60" />
            </div>
            <span className={`
              text-xs font-medium px-2.5 py-1 rounded-md
              bg-white/[0.03] border border-white/[0.06]
              text-white/40
            `}>
              {symbol}
            </span>
          </div>
          
          {/* Label */}
          <div className="mb-1.5">
            <span className="text-xs text-white/30">{t.balance}</span>
          </div>
          
          {/* Balance */}
          {isBlurred ? (
            <div className="flex flex-col items-center justify-center min-h-[40px]">
              <span className="text-sm font-medium text-white/30">
                {t.apiNotConnected}
              </span>
            </div>
          ) : (
            <div className="text-xl font-semibold text-white font-mono tracking-tight">
              <span>{safeBalance !== null ? parseFloat(safeBalance).toFixed(8) : '0.00000000'}</span>
            </div>
          )}
          
          {/* USD Value - расчет с правильным курсом для каждой монеты */}
          {!isBlurred && safeBalance !== null && safeBalance > 0 && (
            <div className="mt-1.5 text-xs text-white/30">
              ≈ ${(parseFloat(safeBalance) * rate).toFixed(2)} USD
            </div>
          )}
        </div>
      </GlassCard>
    </motion.div>
  )
}

// Компонент формы подключения API
const ApiConnectionForm = ({ exchange, logo, onConnect, onDisconnect, isConnected, t, delay }) => {
  const [apiKey, setApiKey] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [showSecret, setShowSecret] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!apiKey || !secretKey) {
      setError('Заполните все поля')
      return
    }

    setIsLoading(true)
    setError('')
    setSuccess('')

    const result = await onConnect(exchange, apiKey, secretKey)
    
    setIsLoading(false)
    
    if (result.success) {
      setSuccess('API успешно подключен и валидирован! ✓')
      setApiKey('')
      setSecretKey('')
      // Закрываем форму через 1 секунду после успеха
      setTimeout(() => {
        setIsExpanded(false)
        setSuccess('')
      }, 1500)
    } else {
      // Обработка различных типов ошибок
      const errorMsg = result.error || 'Ошибка подключения'
      
      let displayError = errorMsg
      
      if (errorMsg.includes('Неверные API ключи') || errorMsg.includes('Ошибка аутентификации')) {
        displayError = `❌ Неверные API ключи для ${exchange}. Проверьте их корректность в Personal Area биржи.`
      } else if (errorMsg.includes('503') || errorMsg.includes('временно недоступна') || errorMsg.includes('ExchangeNotAvailable')) {
        displayError = `⚠️  ${exchange} временно недоступна. Проверьте подключение к интернету. Попробуйте позже.`
      } else if (errorMsg.includes('Сервер недоступен')) {
        displayError = '❌ Бэкенд недоступен. Убедитесь, что сервер запущен.'
      } else if (errorMsg.includes('DNS') || errorMsg.includes('сети') || errorMsg.includes('Connection')) {
        displayError = '⚠️  Ошибка сети/DNS. Проверьте подключение к интернету и попробуйте снова.'
      }
      
      setError(displayError)
    }
  }

  const handleDisconnect = () => {
    setSuccess('')
    setError('')
    onDisconnect(exchange)
    setApiKey('')
    setSecretKey('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      <GlassCard className="overflow-hidden" hover={false}>
        {/* Header */}
        <div 
          className={`p-3 flex items-center justify-between ${!isConnected ? 'cursor-pointer' : ''}`}
          onClick={() => !isConnected && setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-2.5">
            <div className={`
              w-8 h-8 rounded-lg
              bg-white/[0.03]
              border border-white/[0.08]
              flex items-center justify-center
            `}>
              {logo}
            </div>
            <div>
              <h3 className="font-medium text-white/90 text-sm">
                {exchange.charAt(0).toUpperCase() + exchange.slice(1)}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                {isConnected ? (
                  <>
                    <StatusDot status="active" />
                    <span className="text-xs text-white/50">{t.apiConnected}</span>
                  </>
                ) : (
                  <>
                    <StatusDot status="inactive" />
                    <span className="text-xs text-white/30">{t.apiNotConnected}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isConnected ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  handleDisconnect()
                }}
                className="text-white/40 hover:text-red-400"
                icon={<Unlink size={14} strokeWidth={1.5} />}
              >
                {t.disconnect}
              </Button>
            ) : (
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <svg className="w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </motion.div>
            )}
          </div>
        </div>

        {/* Form */}
        <AnimatePresence>
          {isExpanded && !isConnected && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <form onSubmit={handleSubmit} className="p-4 border-t border-white/[0.04]">
                {/* Сообщение о ошибке */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-500/5 border border-red-500/10 text-red-400"
                  >
                    <AlertCircle size={16} strokeWidth={1.5} />
                    <span className="text-sm">{error}</span>
                  </motion.div>
                )}

                {/* Сообщение об успехе */}
                {success && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                    </svg>
                    <span className="text-sm">{success}</span>
                  </motion.div>
                )}

                <div className="space-y-3">
                  {/* API Key */}
                  <div>
                    <label className="block text-xs font-medium text-white/40 mb-1.5">
                      API Key
                    </label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} strokeWidth={1.5} />
                      <input
                        type="text"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder={t.enterApiKey}
                        disabled={isLoading}
                        className="w-full bg-white/[0.02] border border-white/[0.08] rounded-lg py-3 pl-11 pr-4 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors disabled:opacity-50"
                      />
                    </div>
                  </div>

                  {/* Secret Key */}
                  <div>
                    <label className="block text-xs font-medium text-white/40 mb-1.5">
                      Secret Key
                    </label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} strokeWidth={1.5} />
                      <input
                        type={showSecret ? 'text' : 'password'}
                        value={secretKey}
                        onChange={(e) => setSecretKey(e.target.value)}
                        placeholder={t.enterSecretKey}
                        disabled={isLoading}
                        className="w-full bg-white/[0.02] border border-white/[0.08] rounded-lg py-3 pl-11 pr-11 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors disabled:opacity-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecret(!showSecret)}
                        disabled={isLoading}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/50 transition-colors disabled:opacity-50"
                      >
                        {showSecret ? <EyeOff size={18} strokeWidth={1.5} /> : <Eye size={18} strokeWidth={1.5} />}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    variant="primary"
                    className="w-full"
                    loading={isLoading}
                    disabled={isLoading}
                    icon={<Zap size={16} strokeWidth={1.5} />}
                  >
                    {isLoading ? 'Проверка API...' : t.validate}
                  </Button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </motion.div>
  )
}

const Profile = () => {
  const { t: tRaw } = useLanguage()
  // Защита: убедимся, что t это объект, а не Promise
  const t = (tRaw && typeof tRaw === 'object' && !Array.isArray(tRaw)) ? tRaw : { home: 'Home', profile: 'Profile', trade: 'Trade', settings: 'Settings', balance: 'Balance', connectApi: 'Connect API', apiConnected: 'API Connected', apiNotConnected: 'API Not Connected', enterApiKey: 'Enter API Key', enterSecretKey: 'Enter Secret Key', validate: 'Validate', disconnect: 'Disconnect' }
  const { apiConnections, connectApi, disconnectApi, balances, hasAnyConnection, refreshBalances } = useApi()
  
  // Состояние загрузки
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [selectedExchange, setSelectedExchange] = useState('all') // 'all' или название биржи

  // Биржи
  const exchanges = [
    { name: 'bybit', logo: <span className="text-sm font-semibold text-white/70">B</span> },
    { name: 'binance', logo: <span className="text-sm font-semibold text-white/70">BN</span> },
    { name: 'bingx', logo: <span className="text-sm font-semibold text-white/70">BX</span> },
    { name: 'bitget', logo: <span className="text-sm font-semibold text-white/70">BG</span> },
  ]
  
  // Загрузка данных и обновление балансов
  useEffect(() => {
    const initData = async () => {
      // Если есть подключения, обновляем балансы
      if (hasAnyConnection && refreshBalances) {
        setIsRefreshing(true)
        await refreshBalances()
        setIsRefreshing(false)
      }
      setIsLoading(false)
    }
    
    initData()
  }, [hasAnyConnection, refreshBalances])

  // Обработчик ручного обновления балансов
  const handleRefreshBalances = async () => {
    if (refreshBalances && !isRefreshing) {
      setIsRefreshing(true)
      await refreshBalances()
      setIsRefreshing(false)
    }
  }
  
  // Получение баланса для отображения (по выбранной бирже или всех)
  const getDisplayBalance = (symbol) => {
    // Защитная проверка: убедимся, что balances существует и является объектом
    if (!balances || typeof balances !== 'object') {
      return null
    }
    
    if (selectedExchange === 'all') {
      // Сумма по всем биржам
      let total = 0
      for (const exchange of Object.keys(balances)) {
        if (balances[exchange] && balances[exchange][symbol] !== null) {
          const val = balances[exchange][symbol]
          // Защита от Promise
          if (typeof val === 'number' && !isNaN(val)) {
            total += val
          }
        }
      }
      return total > 0 ? total : null
    } else {
      // Берем из конкретной биржи
      const balance = balances[selectedExchange]?.[symbol]
      // Защита от Promise
      if (typeof balance === 'number' && !isNaN(balance)) {
        return balance
      }
      return null
    }
  }
  
  // Получение списка подключенных бирж
  const connectedExchanges = Object.keys(apiConnections).filter(ex => 
    apiConnections[ex]?.connected && apiConnections[ex]?.validated
  )
  
  // Показываем скелетоны во время загрузки
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-24 pb-12">
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-white/[0.015] rounded-full blur-[150px]" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <div className="h-8 w-32 bg-white/[0.03] rounded-lg mb-2 shimmer" />
            <div className="h-4 w-64 bg-white/[0.03] rounded-lg shimmer" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-24 pb-12">
      {/* Анимированный фон с частицами и линиями */}
      <AnimatedBackground />
      
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-white/[0.015] rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-white/[0.01] rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 tracking-tight">
            {t.profile}
          </h1>
          <p className="text-sm text-white/40">
            Управляйте своими API ключами и просматривайте балансы
          </p>
        </motion.div>

        {/* Balance Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-10"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-medium text-white/50 flex items-center gap-2">
                <DollarSign size={16} strokeWidth={1.5} className="text-white/40" />
                {t.balance}
              </h2>
              
              {/* Переключатель биржи */}
              {hasAnyConnection && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedExchange('all')}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                      selectedExchange === 'all'
                        ? 'bg-white/10 text-white border border-white/20'
                        : 'bg-white/[0.02] text-white/40 border border-white/[0.08] hover:text-white/60'
                    }`}
                  >
                    Все
                  </button>
                  {connectedExchanges.map(exchange => (
                    <button
                      key={exchange}
                      onClick={() => setSelectedExchange(exchange)}
                      className={`text-xs px-3 py-1.5 rounded-lg transition-all capitalize ${
                        selectedExchange === exchange
                          ? 'bg-white/10 text-white border border-white/20'
                          : 'bg-white/[0.02] text-white/40 border border-white/[0.08] hover:text-white/60'
                      }`}
                    >
                      {exchange}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {hasAnyConnection && (
              <button
                onClick={handleRefreshBalances}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 text-xs text-white/30 hover:text-white/50 transition-colors disabled:opacity-50"
              >
                <RefreshCw 
                  size={14} 
                  strokeWidth={1.5} 
                  className={isRefreshing ? 'animate-spin' : ''} 
                />
                {isRefreshing ? 'Обновление...' : 'Обновить'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <BalanceCard
              icon={Bitcoin}
              name="Bitcoin"
              symbol="BTC"
              balance={getDisplayBalance('BTC')}
              isBlurred={!hasAnyConnection}
              delay={0.08}
            />
            <BalanceCard
              icon={DollarSign}
              name="Tether"
              symbol="USDT"
              balance={getDisplayBalance('USDT')}
              isBlurred={!hasAnyConnection}
              delay={0.16}
            />
            <BalanceCard
              icon={Coins}
              name="Ethereum"
              symbol="ETH"
              balance={getDisplayBalance('ETH')}
              isBlurred={!hasAnyConnection}
              delay={0.24}
            />
          </div>
        </motion.div>

        {/* API Connections */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-sm font-medium text-white/50 mb-4 flex items-center gap-2">
            <Link2 size={16} strokeWidth={1.5} className="text-white/40" />
            {t.connectApi}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {exchanges.map((exchange, index) => (
              <ApiConnectionForm
                key={exchange.name}
                exchange={exchange.name}
                logo={exchange.logo}
                onConnect={connectApi}
                onDisconnect={disconnectApi}
                isConnected={apiConnections[exchange.name]?.connected || false}
                t={t}
                delay={0.08 * index}
              />
            ))}
          </div>
        </motion.div>

        {/* Security Notice */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-10"
        >
          <GlassCard className="p-5" hover={false}>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center flex-shrink-0">
                <Shield className="text-white/50" size={20} strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-medium text-white/90 mb-1.5 text-sm">
                  Безопасность ваших данных
                </h3>
                <p className="text-xs text-white/35 leading-relaxed">
                  Ваши API ключи хранятся локально в вашем браузере и никогда не передаются на сторонние серверы. 
                  Мы рекомендуем использовать API ключи только с правами на чтение и торговлю, без права вывода средств.
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}

export default Profile

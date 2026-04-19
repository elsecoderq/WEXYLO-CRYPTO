import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Sun, 
  Moon, 
  Globe, 
  Bell, 
  Shield, 
  Palette,
  Check,
  ChevronRight,
  Info,
  Trash2,
  Download,
  Volume2,
  VolumeX,
  Monitor,
  Languages
} from 'lucide-react'
import { useTheme, useLanguage, useApi } from '../App'
import GlassCard, { Button } from '../components/ui/GlassCard'
import { SkeletonCard } from '../components/ui/Skeleton'
import AnimatedBackground from '../components/ui/AnimatedBackground'

// Анимации
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.08 }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
}

// Компонент переключателя - минималистичный
const Toggle = ({ enabled, onChange }) => (
  <button
    onClick={() => onChange(!enabled)}
    className={`
      relative w-12 h-6 rounded-full
      transition-all duration-200
      ${enabled 
        ? 'bg-white/20' 
        : 'bg-white/5 border border-white/10'
      }
    `}
  >
    <motion.div
      animate={{ x: enabled ? 24 : 2 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`
        absolute top-1 w-4 h-4 rounded-full
        ${enabled ? 'bg-white' : 'bg-white/40'}
      `}
    />
  </button>
)

// Компонент карточки настройки
const SettingCard = ({ icon: Icon, title, description, children, delay }) => (
  <motion.div
    variants={itemVariants}
  >
    <GlassCard className="p-4" hover={false}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`
            w-9 h-9 rounded-lg
            bg-white/[0.03]
            border border-white/[0.06]
            flex items-center justify-center
          `}>
            <Icon className="text-white/50" size={18} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-medium text-white/90 text-sm">{title}</h3>
            {description && (
              <p className="text-xs text-white/35 mt-0.5">{description}</p>
            )}
          </div>
        </div>
        {children}
      </div>
    </GlassCard>
  </motion.div>
)

// Компонент выбора языка
const LanguageSelector = ({ language, setLanguage }) => {
  const [isOpen, setIsOpen] = useState(false)
  
  const languages = [
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
  ]

  const currentLang = languages.find(l => l.code === language)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center gap-2 px-3 py-2 rounded-lg
          bg-white/[0.03] border border-white/[0.08]
          hover:border-white/20
          transition-colors duration-200
        `}
      >
        <span className="text-base">{currentLang?.flag}</span>
        <span className="text-white/80 text-sm">{currentLang?.name}</span>
        <ChevronRight 
          size={14} 
          strokeWidth={1.5}
          className={`text-white/30 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}
        />
      </button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          className={`
            absolute top-full right-0 mt-2 w-40
            bg-[#121212]/95 backdrop-blur-2xl
            border border-white/[0.08]
            rounded-xl overflow-hidden
            shadow-2xl
            z-50
          `}
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang.code)
                setIsOpen(false)
              }}
              className={`
                w-full flex items-center justify-between px-3 py-2.5
                transition-colors duration-150
                ${language === lang.code
                  ? 'bg-white/[0.05] text-white'
                  : 'text-white/50 hover:bg-white/[0.02] hover:text-white/80'
                }
              `}
            >
              <div className="flex items-center gap-2">
                <span>{lang.flag}</span>
                <span className="text-sm">{lang.name}</span>
              </div>
              {language === lang.code && <Check size={14} strokeWidth={1.5} className="text-white/60" />}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  )
}

// Компонент выбора темы
const ThemeSelector = ({ isDark, setIsDark }) => {
  const themes = [
    { value: true, icon: Moon, label: 'Тёмная' },
    { value: false, icon: Sun, label: 'Светлая' },
  ]

  return (
    <div className="flex items-center gap-1.5">
      {themes.map((theme) => {
        const Icon = theme.icon
        const isActive = isDark === theme.value
        
        return (
          <button
            key={theme.label}
            onClick={() => setIsDark(theme.value)}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg
              transition-all duration-200
              ${isActive
                ? 'bg-white/[0.08] border border-white/15 text-white'
                : 'bg-transparent border border-transparent text-white/40 hover:text-white/70'
              }
            `}
          >
            <Icon size={14} strokeWidth={1.5} />
            <span className="text-sm font-medium">{theme.label}</span>
          </button>
        )
      })}
    </div>
  )
}

const Settings = () => {
  const { isDark, setIsDark } = useTheme()
  const { language, setLanguage, t: tRaw } = useLanguage()
  // Защита: убедимся, что t это объект
  const t = (tRaw && typeof tRaw === 'object' && !Array.isArray(tRaw)) ? tRaw : { settings: 'Settings', theme: 'Theme', darkTheme: 'Dark', lightTheme: 'Light', language: 'Language' }
  const { apiConnections, disconnectApi } = useApi()
  
  // Состояние загрузки
  const [isLoading, setIsLoading] = useState(true)
  
  // Локальные настройки
  const [notifications, setNotifications] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  
  // Имитация загрузки данных
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 600)
    return () => clearTimeout(timer)
  }, [])
  
  // Показываем скелетоны во время загрузки
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-24 pb-12">
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-white/[0.01] rounded-full blur-[120px]" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="h-8 w-32 bg-white/[0.03] rounded-lg mb-2 shimmer" />
            <div className="h-4 w-48 bg-white/[0.03] rounded-lg shimmer" />
          </div>
          <div className="space-y-6">
            {[1, 2, 3, 4].map((section) => (
              <div key={section}>
                <div className="h-3 w-24 bg-white/[0.03] rounded mb-3 shimmer" />
                <div className="space-y-2">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              </div>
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
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-white/[0.01] rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-white/[0.008] rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1 tracking-tight">
            {t.settings}
          </h1>
          <p className="text-sm text-white/40">
            Настройте приложение под себя
          </p>
        </motion.div>

        {/* Settings Sections */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Appearance */}
          <section>
            <h2 className="text-xs font-medium text-white/40 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <Palette size={12} strokeWidth={1.5} />
              Внешний вид
            </h2>
            
            <div className="space-y-2">
              <SettingCard
                icon={isDark ? Moon : Sun}
                title={t.theme}
                description={isDark ? t.darkTheme : t.lightTheme}
              >
                <ThemeSelector isDark={isDark} setIsDark={setIsDark} />
              </SettingCard>

              <SettingCard
                icon={Languages}
                title={t.language}
                description={language === 'ru' ? 'Русский' : 'English'}
              >
                <LanguageSelector
                  language={language}
                  setLanguage={setLanguage}
                />
              </SettingCard>
            </div>
          </section>

          {/* Notifications */}
          <section>
            <h2 className="text-xs font-medium text-white/40 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <Bell size={12} strokeWidth={1.5} />
              Уведомления
            </h2>
            
            <div className="space-y-2">
              <SettingCard
                icon={Bell}
                title="Push-уведомления"
                description="Получать уведомления о важных событиях"
              >
                <Toggle enabled={notifications} onChange={setNotifications} />
              </SettingCard>

              <SettingCard
                icon={soundEnabled ? Volume2 : VolumeX}
                title="Звуковые сигналы"
                description="Звук при исполнении ордеров"
              >
                <Toggle enabled={soundEnabled} onChange={setSoundEnabled} />
              </SettingCard>
            </div>
          </section>

          {/* Data */}
          <section>
            <h2 className="text-xs font-medium text-white/40 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <Globe size={12} strokeWidth={1.5} />
              Данные
            </h2>
            
            <div className="space-y-2">
              <SettingCard
                icon={Monitor}
                title="Автообновление"
                description="Автоматическое обновление данных"
              >
                <Toggle enabled={autoRefresh} onChange={setAutoRefresh} />
              </SettingCard>

              <SettingCard
                icon={Download}
                title="Экспорт данных"
                description="Скачать историю сделок"
              >
                <Button variant="secondary" size="sm">
                  Экспорт
                </Button>
              </SettingCard>
            </div>
          </section>

          {/* API Connections */}
          <section>
            <h2 className="text-xs font-medium text-white/40 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <Shield size={12} strokeWidth={1.5} />
              API подключения
            </h2>
            
            <div className="space-y-2">
              {Object.entries(apiConnections).map(([exchange, config]) => (
                <SettingCard
                  key={exchange}
                  icon={Shield}
                  title={exchange.charAt(0).toUpperCase() + exchange.slice(1)}
                  description={config.connected ? 'Подключен' : 'Не подключен'}
                >
                  {config.connected && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => disconnectApi(exchange)}
                      className="text-white/40 hover:text-red-400"
                    >
                      Отключить
                    </Button>
                  )}
                </SettingCard>
              ))}
            </div>
          </section>

          {/* Danger Zone */}
          <section>
            <h2 className="text-xs font-medium mb-3 flex items-center gap-2 text-red-400/70 uppercase tracking-wider">
              <Trash2 size={12} strokeWidth={1.5} />
              Опасная зона
            </h2>
            
            <motion.div variants={itemVariants}>
              <GlassCard 
                className="p-4 border-red-500/10" 
                hover={false}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-white/90 text-sm">
                      Сбросить все настройки
                    </h3>
                    <p className="text-xs text-white/30 mt-0.5">
                      Удалить все сохранённые данные и API ключи
                    </p>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      if (confirm('Вы уверены? Это действие нельзя отменить.')) {
                        localStorage.clear()
                        window.location.reload()
                      }
                    }}
                  >
                    Сбросить
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          </section>

          {/* Info */}
          <motion.div
            variants={itemVariants}
          >
            <GlassCard className="p-4" hover={false}>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center justify-center flex-shrink-0">
                  <Info className="text-white/40" size={18} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-medium text-white/90 mb-1 text-sm">
                    WEXYLO CRYPTO <span className="text-white/40">v1.0.0</span>
                  </h3>
                  <p className="text-xs text-white/30 leading-relaxed">
                    Профессиональный торговый терминал для криптовалют. 
                    Все данные хранятся локально на вашем устройстве.
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

export default Settings

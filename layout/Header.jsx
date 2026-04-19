import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Menu, 
  X, 
  User, 
  TrendingUp, 
  Settings, 
  Home,
  ChevronDown,
  Globe
} from 'lucide-react'
import { useTheme, useLanguage, useApi } from '../../App'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { isDark } = useTheme()
  const { language, setLanguage, t: tRaw } = useLanguage()
  // Защита: убедимся, что t это объект
  const t = (tRaw && typeof tRaw === 'object' && !Array.isArray(tRaw)) ? tRaw : { home: 'Home', profile: 'Profile', trade: 'Trade', settings: 'Settings' }
  const { hasAnyConnection } = useApi()

  // Отслеживание скролла для эффекта шапки
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    { path: '/', label: t.home, icon: Home },
    { path: '/profile', label: t.profile, icon: User },
    { path: '/trade', label: t.trade, icon: TrendingUp },
    { path: '/settings', label: t.settings, icon: Settings },
  ]

  const isActive = (path) => location.pathname === path

  return (
    <header 
      className={`
        fixed top-0 left-0 right-0 z-50
        h-16 md:h-20
        backdrop-blur-xl
        border-b border-white/5
        transition-all duration-300
        ${scrolled 
          ? 'bg-black/80' 
          : 'bg-black/20'
        }
      `}
    >
      <div className="w-full h-full flex justify-between items-center px-4 sm:px-6 lg:px-8">
        {/* Logo - Strict Left */}
        <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
          <motion.div 
            className="relative w-9 h-9 md:w-10 md:h-10 flex-shrink-0"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <img 
              src="/logo.svg" 
              alt="WEXYLO" 
              className="w-full h-full"
            />
          </motion.div>
          
          <div className="flex flex-col">
            <span className="text-base md:text-lg font-bold tracking-tight text-white">
              WEXYLO
            </span>
            <span className="text-[9px] md:text-[10px] font-semibold tracking-[0.3em] text-white/40 -mt-0.5">
              CRYPTO
            </span>
          </div>
        </Link>

        {/* Desktop Navigation - Strict Right */}
        <nav className="hidden md:flex items-center gap-0.5 flex-shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.path)
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className="group relative"
              >
                <div className="relative px-4 py-2 rounded-lg flex items-center gap-2">
                  {/* Фоновая подложка - всегда присутствует */}
                  <div 
                    className={`
                      absolute inset-0 rounded-lg transition-all duration-200
                      ${active 
                        ? 'bg-white/[0.08]' 
                        : 'bg-transparent group-hover:bg-white/[0.05]'
                      }
                    `}
                  />
                  
                  {/* Иконка */}
                  <Icon 
                    size={16} 
                    strokeWidth={1.2} 
                    className={`
                      relative z-10 transition-colors duration-200
                      ${active ? 'text-white' : 'text-white/40 group-hover:text-white/70'}
                    `}
                  />
                  
                  {/* Текст */}
                  <span 
                    className={`
                      relative z-10 text-sm font-medium transition-colors duration-200
                      ${active ? 'text-white' : 'text-white/40 group-hover:text-white/70'}
                    `}
                  >
                    {item.label}
                  </span>
                  
                  {/* Нижнее подчеркивание для активного состояния */}
                  {active && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-white/30"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </div>
              </Link>
            )
          })}
          
          {/* Divider */}
          <div className="w-px h-5 bg-white/10 mx-2" />
          
          {/* Language Selector */}
          <button
            onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')}
            className="group relative px-3 py-2 rounded-lg"
          >
            <div className="absolute inset-0 rounded-lg bg-transparent group-hover:bg-white/[0.05] transition-colors duration-200" />
            <div className="relative z-10 flex items-center gap-2">
              <Globe size={16} strokeWidth={1.2} className="text-white/40 group-hover:text-white/70 transition-colors duration-200" />
              <span className="text-sm font-medium text-white/40 group-hover:text-white/70 transition-colors duration-200">
                {language.toUpperCase()}
              </span>
            </div>
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="group relative px-3 py-2 rounded-lg"
            >
              <div className="absolute inset-0 rounded-lg bg-transparent group-hover:bg-white/[0.05] transition-colors duration-200" />
              <div className="relative z-10 flex items-center gap-2">
                <div className="relative">
                  <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center">
                    <User size={12} strokeWidth={1.2} className="text-white" />
                  </div>
                  {hasAnyConnection && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-white border border-black" />
                  )}
                </div>
                <ChevronDown 
                  size={12} 
                  strokeWidth={1.2}
                  className={`text-white/40 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`}
                />
              </div>
            </button>

            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-48 bg-black/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                >
                  <div className="py-1">
                    {navItems.map((item) => {
                      const Icon = item.icon
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsProfileOpen(false)}
                          className={`
                            flex items-center gap-3 px-4 py-2.5
                            transition-colors duration-150
                            ${isActive(item.path) 
                              ? 'text-white bg-white/[0.05]' 
                              : 'text-white/50 hover:text-white hover:bg-white/[0.03]'
                            }
                          `}
                        >
                          <Icon size={14} strokeWidth={1.2} />
                          <span className="text-sm font-medium">{item.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden p-2 rounded-lg bg-white/[0.05] border border-white/10 text-white/60 hover:text-white transition-colors duration-200"
        >
          {isMenuOpen ? <X size={18} strokeWidth={1.2} /> : <Menu size={18} strokeWidth={1.2} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-black/90 backdrop-blur-xl border-b border-white/5"
          >
            <div className="px-4 py-3 space-y-0.5">
              {navItems.map((item, index) => {
                const Icon = item.icon
                const active = isActive(item.path)
                
                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      to={item.path}
                      onClick={() => setIsMenuOpen(false)}
                      className="group relative flex items-center gap-3 px-4 py-3 rounded-lg"
                    >
                      {/* Фоновая подложка */}
                      <div 
                        className={`
                          absolute inset-0 rounded-lg transition-all duration-200
                          ${active 
                            ? 'bg-white/[0.08]' 
                            : 'bg-transparent group-hover:bg-white/[0.05]'
                          }
                        `}
                      />
                      
                      <Icon 
                        size={18} 
                        strokeWidth={1.2} 
                        className={`relative z-10 transition-colors duration-200 ${active ? 'text-white' : 'text-white/40'}`}
                      />
                      <span className={`relative z-10 font-medium transition-colors duration-200 ${active ? 'text-white' : 'text-white/40'}`}>
                        {item.label}
                      </span>
                    </Link>
                  </motion.div>
                )
              })}
              
              {/* Language Selector Mobile */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="pt-2 mt-2 border-t border-white/5"
              >
                <button
                  onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white/[0.03] border border-white/5 text-white/50 hover:text-white transition-colors duration-200"
                >
                  <Globe size={16} strokeWidth={1.2} />
                  <span className="font-medium">{language === 'ru' ? 'English' : 'Русский'}</span>
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header

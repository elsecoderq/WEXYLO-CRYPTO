import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Wrench, Clock, RefreshCw, Bell, CheckCircle } from 'lucide-react'
import GlassCard, { Button, TextGradient } from '../components/ui/GlassCard'
import './Maintenance.css'

const Maintenance = () => {
  const [email, setEmail] = useState('')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [countdown, setCountdown] = useState({
    hours: 2,
    minutes: 45,
    seconds: 30
  })

  // Обратный отсчёт
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        let { hours, minutes, seconds } = prev
        
        if (seconds > 0) {
          seconds--
        } else if (minutes > 0) {
          minutes--
          seconds = 59
        } else if (hours > 0) {
          hours--
          minutes = 59
          seconds = 59
        }
        
        return { hours, minutes, seconds }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email) {
      setIsSubscribed(true)
      setEmail('')
    }
  }

  const formatNumber = (num) => num.toString().padStart(2, '0')

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-[600px] h-[600px] bg-white/[0.01] rounded-full blur-[180px]" />
        <div className="absolute bottom-1/3 right-1/3 w-[400px] h-[400px] bg-white/[0.008] rounded-full blur-[120px]" />
        
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-20 maintenance-grid"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative max-w-xl w-full mx-4"
      >
        <GlassCard className="p-8 md:p-12 text-center overflow-hidden">
          {/* Animated Background Element */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/[0.03] rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-white/[0.02] rounded-full blur-3xl" />

          {/* Icon with Animation */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-8 relative"
          >
            <div className="relative inline-flex">
              {/* Rotating glow */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 rounded-2xl blur-xl scale-150"
              />
              
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.1] flex items-center justify-center">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Wrench size={36} strokeWidth={1.5} className="text-white/60" />
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <TextGradient 
              as="h1" 
              className="text-2xl md:text-3xl font-bold mb-3 tracking-tight"
            >
              Технические работы
            </TextGradient>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-white/40 mb-8 leading-relaxed max-w-md mx-auto"
          >
            Мы улучшаем WEXYLO CRYPTO для вас. Сервис временно недоступен, 
            но скоро вернётся с новыми возможностями.
          </motion.p>

          {/* Countdown Timer */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center justify-center gap-2 mb-3">
              <Clock size={14} strokeWidth={1.5} className="text-white/30" />
              <span className="text-xs text-white/30 uppercase tracking-wider">
                Ориентировочное время до завершения
              </span>
            </div>
            
            <div className="flex items-center justify-center gap-3 md:gap-4">
              {[
                { value: countdown.hours, label: 'часов' },
                { value: countdown.minutes, label: 'минут' },
                { value: countdown.seconds, label: 'секунд' },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3 md:gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center">
                      <span className="text-2xl md:text-3xl font-bold text-white font-mono">
                        {formatNumber(item.value)}
                      </span>
                    </div>
                    <span className="text-[10px] text-white/25 mt-2 uppercase tracking-wider">
                      {item.label}
                    </span>
                  </div>
                  
                  {index < 2 && (
                    <span className="text-2xl text-white/20 font-bold mb-6">:</span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Subscribe Form */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            {!isSubscribed ? (
              <form onSubmit={handleSubscribe} className="max-w-sm mx-auto">
                <p className="text-xs text-white/30 mb-3">
                  Получите уведомление, когда сервис снова будет доступен
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="flex-1 px-4 py-2.5 rounded-lg input-glass text-sm"
                  />
                  <Button 
                    type="submit"
                    variant="primary"
                    icon={<Bell size={14} strokeWidth={1.5} />}
                  >
                    Уведомить
                  </Button>
                </div>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center gap-2 text-[#4ADE80]"
              >
                <CheckCircle size={18} strokeWidth={1.5} />
                <span className="text-sm">Мы уведомим вас, когда всё будет готово!</span>
              </motion.div>
            )}
          </motion.div>

          {/* Progress Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="mt-10 pt-6 border-t border-white/[0.04]"
          >
            <div className="flex items-center justify-center gap-6 text-xs text-white/25">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                <span>Обновление системы</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                <span>Оптимизация базы данных</span>
              </div>
            </div>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-white/20">
              <RefreshCw size={12} strokeWidth={1.5} className="animate-spin" />
              <span className="text-xs">Обновите страницу через несколько минут</span>
            </div>
          </motion.div>
        </GlassCard>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="text-center text-xs text-white/20 mt-6"
        >
          Спасибо за ваше терпение. Команда WEXYLO CRYPTO
        </motion.p>
      </motion.div>
    </div>
  )
}

export default Maintenance

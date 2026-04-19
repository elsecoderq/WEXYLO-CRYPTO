import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion'
import { 
  TrendingUp, 
  Shield, 
  Zap, 
  BarChart3,
  ChevronDown,
  ArrowRight,
  Activity,
  Globe,
  Lock,
  Sparkles
} from 'lucide-react'
import { useLanguage, useApi } from '../App'
import GlassCard, { Button, TextGradient, FloatingOrb } from '../components/ui/GlassCard'
import AnimatedBackground from '../components/ui/AnimatedBackground'
import './Glavnaya.css'

// Плавные анимации появления
const fadeInUp = {
  hidden: { 
    opacity: 0, 
    y: 40,
    scale: 0.98
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.1, 0.25, 1]
    }
  }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2
    }
  }
}

const staggerItem = {
  hidden: { 
    opacity: 0, 
    y: 30,
    scale: 0.97
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      duration: 0.65,
      ease: [0.25, 0.1, 0.25, 1]
    }
  }
}

// Компонент карточки преимущества - современный минималистичный стиль
const FeatureCard = ({ icon: Icon, title, description, delay, index }) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={staggerItem}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative"
    >
      <motion.div
        animate={{ 
          scale: isHovered ? 1.02 : 1,
          y: isHovered ? -8 : 0
        }}
        transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative h-full"
      >
        {/* Фоновое свечение при наведении */}
        <motion.div
          animate={{ opacity: isHovered ? 0.15 : 0 }}
          transition={{ duration: 0.4 }}
          className="absolute -inset-4 bg-gradient-to-r from-white/10 via-white/5 to-white/10 rounded-3xl blur-2xl"
        />
        
        {/* Карточка */}
        <div className="relative h-full p-8 rounded-2xl bg-gradient-to-br from-white/[0.04] to-transparent backdrop-blur-xl border border-white/[0.06] overflow-hidden">
          {/* Иконка с градиентным свечением */}
          <div className="relative mb-6">
            <motion.div
              animate={{ 
                scale: isHovered ? 1.1 : 1,
                rotate: isHovered ? 5 : 0
              }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              className="relative w-14 h-14 rounded-xl flex items-center justify-center"
            >
              {/* Свечение за иконкой */}
              <motion.div
                animate={{ 
                  opacity: isHovered ? 0.4 : 0.1,
                  scale: isHovered ? 1.5 : 1
                }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 bg-white/20 rounded-xl blur-xl"
              />
              
              {/* Контейнер иконки */}
              <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.1] flex items-center justify-center">
                <Icon 
                  size={24} 
                  strokeWidth={1.5} 
                  className="text-white/70 group-hover:text-white transition-colors duration-300" 
                />
              </div>
            </motion.div>
          </div>

          {/* Контент */}
          <div className="relative">
            <motion.h3 
              animate={{ x: isHovered ? 4 : 0 }}
              transition={{ duration: 0.3 }}
              className="text-xl font-semibold text-white mb-3"
            >
              {title}
            </motion.h3>
            
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ 
                  opacity: isHovered ? 1 : 0.7,
                  height: 'auto'
                }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-sm text-white/40 leading-relaxed">
                  {description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Декоративный уголок */}
          <motion.div
            animate={{ 
              opacity: isHovered ? 0.1 : 0,
              scale: isHovered ? 1 : 0.8
            }}
            transition={{ duration: 0.4 }}
            className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

// Компонент FAQ аккордеона - минималистичный стиль без фона
const FAQItem = ({ question, answer, isOpen, onClick, index }) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={staggerItem}
      className="group"
    >
      <div className="relative">
        {/* Тонкая разделительная линия сверху */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
        
        <button
          onClick={onClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="w-full flex items-center py-6 text-left"
        >
          {/* Номер вопроса - только изменение прозрачности */}
          <motion.span 
            animate={{ 
              opacity: isHovered || isOpen ? 0.6 : 0.3
            }}
            transition={{ duration: 0.3 }}
            className="text-sm font-mono text-white/30 tabular-nums flex-shrink-0 w-8"
          >
            {String(index + 1).padStart(2, '0')}
          </motion.span>
          
          {/* Текст вопроса */}
          <motion.span 
            animate={{ 
              color: isOpen ? 'rgba(255,255,255,1)' : isHovered ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.7)'
            }}
            transition={{ duration: 0.3 }}
            className="font-medium text-base md:text-lg tracking-tight flex-1 min-w-0 truncate"
          >
            {question}
          </motion.span>
          
          {/* Иконка-индикатор - стабильно центрирована */}
          <div className="flex-shrink-0 ml-4 w-8 h-8 rounded-full flex items-center justify-center border border-white/[0.08] bg-white/[0.02]">
            <motion.div
              animate={{ 
                rotate: isOpen ? 180 : 0,
                opacity: isHovered || isOpen ? 0.8 : 0.4
              }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              style={{ originX: 0.5, originY: 0.5 }}
            >
              <ChevronDown size={14} strokeWidth={2} className="text-white" />
            </motion.div>
          </div>
        </button>
        
        {/* Ответ - строго вертикальная анимация */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              className="overflow-hidden"
            >
              <div className="pl-12 pb-6 pr-4">
                <div className="text-sm md:text-base text-white/40 leading-relaxed max-w-2xl">
                  {answer}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

// Анимированные частицы на фоне
const ParticleField = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-0.5 h-0.5 bg-white/15 rounded-full"
          initial={{
            x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
            y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
          }}
          animate={{
            y: [null, -20, 20, -20],
            opacity: [0.1, 0.25, 0.1],
          }}
          transition={{
            duration: 8 + Math.random() * 4,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: Math.random() * 3,
          }}
        />
      ))}
    </div>
  )
}

// Компонент статистики
const StatItem = ({ value, label, delay }) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{
        hidden: { opacity: 0, y: 20, scale: 0.95 },
        visible: { 
          opacity: 1, 
          y: 0, 
          scale: 1,
          transition: {
            duration: 0.6,
            delay,
            ease: [0.25, 0.1, 0.25, 1]
          }
        }
      }}
      className="text-center"
    >
      <div className="text-3xl md:text-4xl font-bold text-white mb-1 tracking-tight">
        {value}
      </div>
      <div className="text-sm text-white/30">
        {label}
      </div>
    </motion.div>
  )
}

const Glavnaya = () => {
  const langCtx = useLanguage()
  // Защита: убедимся, что t это объект
  const tRaw = langCtx?.t
  const t = (tRaw && typeof tRaw === 'object' && !Array.isArray(tRaw)) ? tRaw : { home: 'Home', profile: 'Profile', trade: 'Trade', settings: 'Settings', features: { title: '', realtime: { title: '', desc: '' }, multiExchange: { title: '', desc: '' }, security: { title: '', desc: '' }, analytics: { title: '', desc: '' } }, faq: { title: '', q1: '', a1: '', q2: '', a2: '', q3: '', a3: '', q4: '', a4: '' } }
  const apiCtx = useApi()
  // Защита: проверяем что контекст инициализирован
  const hasAnyConnection = apiCtx?.hasAnyConnection ?? false
  const [openFAQ, setOpenFAQ] = useState(null)

  // Scroll animations
  const { scrollY } = useScroll()
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0])
  const heroY = useTransform(scrollY, [0, 500], [0, 100])

  // FAQ данные
  const faqItems = [
    { question: t.faq.q1, answer: t.faq.a1 },
    { question: t.faq.q2, answer: t.faq.a2 },
    { question: t.faq.q3, answer: t.faq.a3 },
    { question: t.faq.q4, answer: t.faq.a4 },
  ]

  // Преимущества
  const features = [
    {
      icon: Activity,
      title: t.features.realtime.title,
      description: t.features.realtime.desc,
    },
    {
      icon: Globe,
      title: t.features.multiExchange.title,
      description: t.features.multiExchange.desc,
    },
    {
      icon: Lock,
      title: t.features.security.title,
      description: t.features.security.desc,
    },
    {
      icon: BarChart3,
      title: t.features.analytics.title,
      description: t.features.analytics.desc,
    },
  ]

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Анимированный фон с частицами и линиями */}
      <AnimatedBackground />
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background Effects */}
        <div className="absolute inset-0">
          {/* Base gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0F0F0F] to-[#0A0A0A]" />
          
          {/* Grid pattern - very subtle */}
          <div 
            className="absolute inset-0 opacity-30 glavnaya-grid"
          />
          
          {/* Floating Orbs - minimal white */}
          <FloatingOrb size={700} position={{ top: '0%', left: '-5%' }} delay={0} />
          <FloatingOrb size={600} position={{ top: '40%', right: '-5%' }} delay={3} />
          <FloatingOrb size={500} position={{ bottom: '0%', left: '20%' }} delay={6} />
        </div>

        <motion.div 
          style={{ opacity: heroOpacity, y: heroY }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {/* Badge */}
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8
                bg-white/[0.03] border border-white/[0.08]
                backdrop-blur-sm"
            >
              <Sparkles size={14} strokeWidth={1.5} className="text-white/60" />
              <span className="text-sm font-medium text-white/60">
                Powered by TradingView
              </span>
            </motion.div>

            {/* Title with glow effect */}
            <motion.div variants={fadeInUp} className="mb-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight">
                <TextGradient 
                  as="span" 
                  className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl drop-shadow-[0_0_40px_rgba(255,255,255,0.15)]"
                >
                  WEXYLO CRYPTO
                </TextGradient>
              </h1>
            </motion.div>

            {/* Subtitle */}
            <motion.p
              variants={fadeInUp}
              className="text-lg sm:text-xl md:text-2xl mb-12 max-w-3xl mx-auto text-white/40"
            >
              Торгуйте криптовалютой с максимальной эффективностью
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeInUp}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20"
            >
              <Link to={hasAnyConnection ? '/trade' : '/profile'}>
                <Button 
                  variant="primary" 
                  size="lg"
                  icon={<ArrowRight size={18} strokeWidth={1.5} />}
                  iconPosition="right"
                  className="shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.15)]"
                >
                  Начать торговать
                </Button>
              </Link>
              
              <a href="#features">
                <Button variant="secondary" size="lg" icon={<ChevronDown size={18} strokeWidth={1.5} />}>
                  Узнать больше
                </Button>
              </a>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={fadeInUp}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12"
            >
              <StatItem value="4+" label="Бирж" delay={0.1} />
              <StatItem value="<50ms" label="Задержка" delay={0.2} />
              <StatItem value="100+" label="Торговых пар" delay={0.3} />
              <StatItem value="24/7" label="Поддержка" delay={0.4} />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.8 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown size={28} strokeWidth={1} className="text-white/15" />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section - Modern Design */}
      <section id="features" className="py-32 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.01] rounded-full blur-[150px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="text-center mb-20"
          >
            <motion.h2 
              variants={fadeInUp}
              className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight"
            >
              {t.features.title}
            </motion.h2>
          </motion.div>

          {/* Features Grid - 2x2 на десктопе, 1 колонка на мобильных */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
          >
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                {...feature}
                delay={index * 0.1}
                index={index}
              />
            ))}
          </motion.div>
        </div>
      </section>

      {/* FAQ Section - Минималистичный дизайн без фона */}
      <section className="py-32 relative">
        {/* Декоративный элемент фона */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.008] rounded-full blur-[120px]" />
        </div>
        
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Заголовок секции */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="text-center mb-20"
          >
            <motion.div 
              variants={fadeInUp}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 border border-white/[0.06] bg-white/[0.02]"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-white/40" />
              <span className="text-xs font-medium text-white/40 uppercase tracking-wider">
                FAQ
              </span>
            </motion.div>
            
            <motion.h2 
              variants={fadeInUp}
              className="text-3xl md:text-4xl font-bold text-white tracking-tight"
            >
              {t.faq.title}
            </motion.h2>
          </motion.div>

          {/* Список вопросов */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="divide-y divide-white/[0.04]"
          >
            {faqItems.map((item, index) => (
              <FAQItem
                key={index}
                question={item.question}
                answer={item.answer}
                isOpen={openFAQ === index}
                onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                index={index}
              />
            ))}
          </motion.div>
          
          {/* Нижняя граница */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent mt-4" />
        </div>
      </section>

      {/* CTA Section - Минималистичный дизайн */}
      <section className="py-32 relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {/* Заголовок */}
            <motion.h2 
              variants={fadeInUp}
              className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight"
            >
              Готовы начать торговать?
            </motion.h2>
            
            {/* Подзаголовок */}
            <motion.p 
              variants={fadeInUp}
              className="text-base text-white/40 mb-8 max-w-xl mx-auto"
            >
              Подключите API ключ вашей биржи и получите доступ к профессиональным инструментам торговли
            </motion.p>
            
            {/* Кнопка */}
            <motion.div variants={fadeInUp}>
              <Link to="/profile">
                <button className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 border border-white/15 text-white font-medium">
                  {t.connectApi}
                  <ArrowRight size={16} strokeWidth={1.5} />
                </button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer - Premium Glassmorphism Design */}
      <footer className="relative py-12 overflow-hidden">
        {/* Glassmorphism Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.02] to-white/[0.04] backdrop-blur-xl" />
        
        {/* Soft Gradient Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            animate={{ 
              opacity: [0.3, 0.5, 0.3],
              scale: [1, 1.1, 1]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-20 -left-20 w-60 h-60 bg-gradient-to-br from-rose-500/5 via-purple-500/5 to-cyan-500/5 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ 
              opacity: [0.2, 0.4, 0.2],
              scale: [1.1, 1, 1.1]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute -bottom-10 -right-10 w-40 h-40 bg-gradient-to-bl from-blue-500/5 via-indigo-500/5 to-purple-500/5 rounded-full blur-2xl"
          />
        </div>

        {/* Top Border Gradient */}
        <div className="absolute top-0 left-0 right-0 h-px">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Logo Section - Centered */}
          <div className="flex flex-col items-center gap-6">
            <motion.div 
              className="flex items-center gap-4"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              {/* Logo Container */}
              <motion.div 
                className="relative"
                whileHover={{ rotate: 5 }}
                transition={{ duration: 0.3 }}
              >
                {/* Glow Effect */}
                <motion.div
                  animate={{ 
                    opacity: [0.3, 0.6, 0.3],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 bg-gradient-to-br from-white/20 to-white/5 rounded-xl blur-lg"
                />
                
                {/* Logo Box */}
                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.12] backdrop-blur-sm flex items-center justify-center shadow-lg shadow-white/5">
                  <span className="text-lg font-bold bg-gradient-to-br from-white to-white/60 bg-clip-text text-transparent">
                    W
                  </span>
                </div>
              </motion.div>
              
              {/* Brand Name */}
              <div className="flex flex-col">
                <motion.span 
                  className="text-lg font-semibold tracking-tight gradient-text-bg"
                  style={{ 
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  WEXYLO CRYPTO
                </motion.span>
                <span className="text-[10px] text-white/25 tracking-widest uppercase">
                  Trading Terminal
                </span>
              </div>
            </motion.div>

            {/* Copyright - Centered */}
            <motion.p 
              className="text-sm text-white/30 font-light tracking-wide text-center"
              initial={{ opacity: 0.5 }}
              whileHover={{ opacity: 0.7 }}
              transition={{ duration: 0.3 }}
            >
              <span className="text-white/20">©</span> 2024 WEXYLO CRYPTO
              <span className="mx-2 text-white/10">·</span>
              <span className="text-white/25">Все права защищены</span>
            </motion.p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Glavnaya

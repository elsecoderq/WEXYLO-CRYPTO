import { motion } from 'framer-motion'

/**
 * GlassCard - Премиальный компонент карточки с эффектом матового стекла
 * Minimalist Glassmorphism 2026 Design System
 */
const GlassCard = ({ 
  children, 
  className = '', 
  animate = true,
  hover = true,
  delay = 0,
  onClick,
  ...props 
}) => {
  // Конфигурация анимации
  const variants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.98
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        delay,
        ease: [0.4, 0, 0.2, 1]
      }
    }
  }

  return (
    <motion.div
      initial={animate ? 'hidden' : false}
      animate={animate ? 'visible' : false}
      variants={animate ? variants : undefined}
      whileHover={hover ? { 
        y: -2,
        transition: { duration: 0.2 }
      } : undefined}
      whileTap={onClick ? { scale: 0.995 } : undefined}
      onClick={onClick}
      className={`
        relative
        bg-gradient-to-br from-white/[0.04] to-white/[0.01]
        backdrop-blur-xl
        border border-white/[0.06]
        rounded-2xl
        shadow-[0_8px_32px_rgba(0,0,0,0.3)]
        transition-all
        duration-300
        ${hover ? 'hover:border-white/[0.12] hover:bg-gradient-to-br hover:from-white/[0.06] hover:to-white/[0.02]' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {/* Контент */}
      {children}
    </motion.div>
  )
}

/**
 * GlassCardHeader - Заголовок карточки
 */
const GlassCardHeader = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-b border-white/[0.04] ${className}`}>
    {children}
  </div>
)

/**
 * GlassCardBody - Тело карточки
 */
const GlassCardBody = ({ children, className = '' }) => (
  <div className={`p-6 ${className}`}>
    {children}
  </div>
)

/**
 * GlassCardFooter - Футер карточки
 */
const GlassCardFooter = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-t border-white/[0.04] ${className}`}>
    {children}
  </div>
)

// Экспорт составных частей
GlassCard.Header = GlassCardHeader
GlassCard.Body = GlassCardBody
GlassCard.Footer = GlassCardFooter

export default GlassCard

/**
 * Button - Премиальная кнопка в минималистичном стиле
 */
export const Button = ({ 
  children, 
  variant = 'primary',
  size = 'md',
  className = '',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  ...props 
}) => {
  const variants = {
    primary: `
      bg-white text-black
      hover:bg-white/90
      active:bg-white/80
    `,
    secondary: `
      bg-transparent 
      border border-white/15 
      text-white/80
      hover:border-white/30 hover:text-white
      hover:bg-white/[0.02]
    `,
    success: `
      bg-[#4ADE80] text-black
      hover:bg-[#4ADE80]/90
    `,
    danger: `
      bg-[#F87171] text-black
      hover:bg-[#F87171]/90
    `,
    ghost: `
      bg-transparent
      text-white/50
      hover:text-white
      hover:bg-white/[0.03]
    `
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2',
  }

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.01 }}
      whileTap={{ scale: disabled ? 1 : 0.99 }}
      disabled={disabled || loading}
      className={`
        relative
        inline-flex
        items-center
        justify-center
        font-medium
        rounded-lg
        transition-all
        duration-200
        disabled:opacity-40
        disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {icon && iconPosition === 'left' && !loading && icon}
      {children}
      {icon && iconPosition === 'right' && icon}
    </motion.button>
  )
}

/**
 * TextGradient - Текст с градиентом
 */
export const TextGradient = ({ 
  children, 
  as: Component = 'span',
  className = ''
}) => {
  return (
    <Component 
      className={`
        bg-gradient-to-r from-white to-white/60
        bg-clip-text text-transparent
        ${className}
      `}
    >
      {children}
    </Component>
  )
}

/**
 * FloatingOrb - Анимированный фоновый шар (минималистичный)
 */
export const FloatingOrb = ({ 
  size = 400, 
  position = { top: '20%', left: '10%' },
  delay = 0 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ 
        opacity: [0.02, 0.04, 0.02],
        scale: [1, 1.05, 1],
        x: [0, 20, 0],
        y: [0, -15, 0]
      }}
      transition={{
        duration: 10,
        delay,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
      className={`
        absolute
        rounded-full
        blur-[120px]
        pointer-events-none
        bg-white
      `}
      style={{
        width: size,
        height: size,
        top: position.top,
        left: position.left,
      }}
    />
  )
}

/**
 * Badge - Статус бейдж
 */
export const Badge = ({ 
  children, 
  variant = 'default',
  className = '' 
}) => {
  const variants = {
    default: 'bg-white/5 text-white/60 border-white/10',
    success: 'bg-[#4ADE80]/10 text-[#4ADE80] border-[#4ADE80]/20',
    error: 'bg-[#F87171]/10 text-[#F87171] border-[#F87171]/20',
    warning: 'bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/20',
  }

  return (
    <span className={`
      inline-flex items-center gap-1.5
      px-2.5 py-1 
      text-xs font-medium 
      rounded-md 
      border
      ${variants[variant]}
      ${className}
    `}>
      {children}
    </span>
  )
}

/**
 * StatusDot - Индикатор статуса
 */
export const StatusDot = ({ 
  status = 'inactive',
  className = '' 
}) => {
  const statusStyles = {
    inactive: 'bg-white/20',
    active: 'bg-[#4ADE80] shadow-[0_0_8px_#4ADE80]',
    error: 'bg-[#F87171] shadow-[0_0_8px_#F87171]',
    warning: 'bg-[#FBBF24] shadow-[0_0_8px_#FBBF24]',
  }

  return (
    <span className={`
      inline-block w-2 h-2 rounded-full
      ${statusStyles[status]}
      ${className}
    `} />
  )
}

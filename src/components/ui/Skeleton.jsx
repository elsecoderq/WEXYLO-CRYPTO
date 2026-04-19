import { motion } from 'framer-motion'

/**
 * Skeleton - Компонент скелетона для загрузки данных
 * Имитирует реальный интерфейс при загрузке
 */

// Базовый скелетон
export const Skeleton = ({ 
  className = '', 
  width, 
  height, 
  rounded = 'lg',
  animate = true 
}) => {
  const roundedStyles = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
    full: 'rounded-full',
  }

  return (
    <motion.div
      initial={animate ? { opacity: 0 } : undefined}
      animate={animate ? { opacity: 1 } : undefined}
      className={`
        bg-white/[0.03]
        ${roundedStyles[rounded]}
        ${className}
      `}
      style={{ width, height }}
    >
      <div className="w-full h-full shimmer" />
    </motion.div>
  )
}

// Скелетон карточки
export const SkeletonCard = ({ className = '' }) => (
  <div className={`p-6 rounded-2xl bg-gradient-to-br from-white/[0.04] to-transparent border border-white/[0.06] ${className}`}>
    <div className="flex items-center gap-4 mb-4">
      <Skeleton width={48} height={48} rounded="xl" />
      <div className="flex-1">
        <Skeleton width="60%" height={16} rounded="md" className="mb-2" />
        <Skeleton width="40%" height={12} rounded="md" />
      </div>
    </div>
    <Skeleton width="100%" height={20} rounded="md" className="mb-2" />
    <Skeleton width="80%" height={16} rounded="md" />
  </div>
)

// Скелетон таблицы
export const SkeletonTable = ({ rows = 5, columns = 4 }) => (
  <div className="rounded-xl bg-gradient-to-br from-white/[0.04] to-transparent border border-white/[0.06] overflow-hidden">
    {/* Header */}
    <div className="flex gap-4 p-4 border-b border-white/[0.04]">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} width={`${100 / columns}%`} height={14} rounded="md" />
      ))}
    </div>
    {/* Rows */}
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div key={rowIndex} className="flex gap-4 p-4 border-b border-white/[0.02]">
        {Array.from({ length: columns }).map((_, colIndex) => (
          <Skeleton 
            key={colIndex} 
            width={`${100 / columns}%`} 
            height={14} 
            rounded="md" 
          />
        ))}
      </div>
    ))}
  </div>
)

// Скелетон графика
export const SkeletonChart = ({ height = 300 }) => (
  <div 
    className="rounded-xl bg-gradient-to-br from-white/[0.04] to-transparent border border-white/[0.06] overflow-hidden"
    style={{ height }}
  >
    <div className="h-full flex items-end justify-around p-4 gap-2">
      {Array.from({ length: 20 }).map((_, i) => (
        <Skeleton 
          key={i} 
          width="4%" 
          height={`${Math.random() * 60 + 20}%`}
          rounded="sm"
        />
      ))}
    </div>
  </div>
)

// Скелетон профиля
export const SkeletonProfile = () => (
  <div className="space-y-6">
    {/* Header */}
    <div className="flex items-center gap-4">
      <Skeleton width={80} height={80} rounded="xl" />
      <div className="flex-1">
        <Skeleton width="40%" height={24} rounded="md" className="mb-2" />
        <Skeleton width="60%" height={14} rounded="md" />
      </div>
    </div>
    
    {/* Stats */}
    <div className="grid grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
    
    {/* Content */}
    <SkeletonTable rows={4} columns={3} />
  </div>
)

// Скелетон торгового терминала
export const SkeletonTerminal = () => (
  <div className="h-full flex gap-4">
    {/* Chart */}
    <div className="flex-1">
      <SkeletonChart height={400} />
    </div>
    
    {/* Sidebar */}
    <div className="w-72 space-y-4">
      <SkeletonCard />
      <SkeletonCard />
    </div>
  </div>
)

// Скелетон списка
export const SkeletonList = ({ items = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: items }).map((_, i) => (
      <div 
        key={i} 
        className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-br from-white/[0.04] to-transparent border border-white/[0.06]"
      >
        <Skeleton width={40} height={40} rounded="lg" />
        <div className="flex-1">
          <Skeleton width="50%" height={14} rounded="md" className="mb-2" />
          <Skeleton width="30%" height={10} rounded="md" />
        </div>
        <Skeleton width={60} height={28} rounded="lg" />
      </div>
    ))}
  </div>
)

export default Skeleton

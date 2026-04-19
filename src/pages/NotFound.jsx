import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Home, ArrowLeft, Search, AlertTriangle } from 'lucide-react'
import GlassCard, { Button, TextGradient } from '../components/ui/GlassCard'
import './NotFound.css'

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-white/[0.01] rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-white/[0.008] rounded-full blur-[120px]" />
        
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-30 not-found-grid"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative max-w-lg w-full mx-4"
      >
        <GlassCard className="p-8 md:p-12 text-center">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-8"
          >
            <div className="relative inline-flex">
              {/* Glow effect */}
              <div className="absolute inset-0 bg-white/10 rounded-2xl blur-2xl scale-150" />
              
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.1] flex items-center justify-center">
                <Search size={36} strokeWidth={1} className="text-white/50" />
              </div>
              
              {/* Question mark */}
              <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#0A0A0A] border border-white/[0.1] flex items-center justify-center">
                <span className="text-sm font-bold text-white/60">?</span>
              </div>
            </div>
          </motion.div>

          {/* Error Code */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <TextGradient 
              as="h1" 
              className="text-7xl md:text-8xl font-bold mb-4 tracking-tight"
            >
              404
            </TextGradient>
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-xl md:text-2xl font-semibold text-white mb-3"
          >
            Страница не найдена
          </motion.h2>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-white/40 mb-8 leading-relaxed"
          >
            Похоже, запрашиваемая страница не существует или была перемещена. 
            Проверьте URL или вернитесь на главную страницу.
          </motion.p>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link to="/">
              <Button 
                variant="primary" 
                icon={<Home size={16} strokeWidth={1.5} />}
              >
                На главную
              </Button>
            </Link>
            
            <button
              onClick={() => window.history.back()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.03] transition-all duration-200"
            >
              <ArrowLeft size={16} strokeWidth={1.5} />
              <span>Назад</span>
            </button>
          </motion.div>

          {/* Additional Help */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="mt-10 pt-6 border-t border-white/[0.04]"
          >
            <p className="text-xs text-white/25">
              Если вы считаете, что это ошибка, обратитесь в{' '}
              <a href="#" className="text-white/40 hover:text-white/60 underline underline-offset-2">
                службу поддержки
              </a>
            </p>
          </motion.div>
        </GlassCard>
      </motion.div>
    </div>
  )
}

export default NotFound

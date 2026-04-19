import { useEffect, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * usePerformanceLogger - Хук для замера производительности навигации
 * Выводит стильное сообщение в консоль:
 * %c [WEXYLO] Route: /settings | Load time: 124ms
 */
export const usePerformanceLogger = () => {
  const location = useLocation()
  const startTimeRef = useRef(null)
  const prevPathRef = useRef(location.pathname)

  // Стилизованный вывод в консоль
  const logPerformance = useCallback((route, duration) => {
    const styles = [
      'color: #ffffff',
      'background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
      'padding: 6px 12px',
      'border-radius: 4px',
      'font-weight: 600',
      'font-size: 12px',
      'border: 1px solid rgba(255,255,255,0.1)'
    ].join(';')
    
    const routeStyles = [
      'color: #ffffff',
      'font-weight: 500'
    ].join(';')
    
    const timeStyles = [
      'color: #4ade80',
      'font-weight: 600'
    ].join(';')

    console.log(
      `%c[WEXYLO]%c Route: ${route} | Load time: %c${duration}ms`,
      styles,
      routeStyles,
      timeStyles
    )
  }, [])

  useEffect(() => {
    const currentPath = location.pathname
    
    // Если путь изменился, замеряем время
    if (prevPathRef.current !== currentPath) {
      if (startTimeRef.current) {
        const endTime = performance.now()
        const duration = Math.round(endTime - startTimeRef.current)
        logPerformance(currentPath, duration)
      }
      
      // Записываем время начала для следующего перехода
      startTimeRef.current = performance.now()
      prevPathRef.current = currentPath
    }
  }, [location.pathname, logPerformance])

  // Функция для ручного замера начала навигации (например, при клике)
  const markNavigationStart = useCallback(() => {
    startTimeRef.current = performance.now()
  }, [])

  return { markNavigationStart }
}

// Алиас для обратной совместимости
export const useNavigationLogger = usePerformanceLogger

export default usePerformanceLogger

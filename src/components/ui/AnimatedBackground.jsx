import { useEffect, useRef, useCallback } from 'react'
import './AnimatedBackground.css'

// Анимированный фон с частицами и линиями
const AnimatedBackground = ({ className = '' }) => {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const pointsRef = useRef([])
  const targetRef = useRef({ x: 0, y: 0 })
  const dimensionsRef = useRef({ width: 0, height: 0 })

  // Класс для кругов
  class Circle {
    constructor(pos, rad, color) {
      this.pos = pos
      this.radius = rad
      this.color = color
    }

    draw(ctx, active) {
      if (!active) return
      ctx.beginPath()
      ctx.arc(this.pos.x, this.pos.y, this.radius, 0, 2 * Math.PI, false)
      ctx.fillStyle = `rgba(156, 217, 249, ${active})`
      ctx.fill()
    }
  }

  // Утилита для расчёта расстояния
  const getDistance = (p1, p2) => {
    return Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2)
  }

  // Анимация смещения точки
  const shiftPoint = useCallback((p, points) => {
    const animate = () => {
      const targetX = p.originX - 50 + Math.random() * 100
      const targetY = p.originY - 50 + Math.random() * 100
      
      // Простая анимация без GSAP
      const duration = 1000 + Math.random() * 1000
      const startX = p.x
      const startY = p.y
      const startTime = performance.now()

      const animateStep = (currentTime) => {
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)
        
        // Easing function (easeInOutCirc)
        const eased = progress < 0.5
          ? (1 - Math.sqrt(1 - Math.pow(2 * progress, 2))) / 2
          : (Math.sqrt(1 - Math.pow(-2 * progress + 2, 2)) + 1) / 2

        p.x = startX + (targetX - startX) * eased
        p.y = startY + (targetY - startY) * eased

        if (progress < 1) {
          requestAnimationFrame(animateStep)
        } else {
          shiftPoint(p, points)
        }
      }

      requestAnimationFrame(animateStep)
    }

    setTimeout(animate, Math.random() * 500)
  }, [])

  // Отрисовка линий между точками
  const drawLines = (ctx, p) => {
    if (!p.active) return
    
    for (let i = 0; i < p.closest.length; i++) {
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(p.closest[i].x, p.closest[i].y)
      ctx.strokeStyle = `rgba(156, 217, 249, ${p.active})`
      ctx.stroke()
    }
  }

  // Инициализация
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let width = window.innerWidth
    let height = window.innerHeight

    // Установка размеров
    canvas.width = width
    canvas.height = height
    dimensionsRef.current = { width, height }

    // Начальная позиция мыши
    targetRef.current = { x: width / 2, y: height / 2 }

    // Создание точек
    const points = []
    const cols = 20
    const rows = 20
    
    for (let x = 0; x < width; x += width / cols) {
      for (let y = 0; y < height; y += height / rows) {
        const px = x + Math.random() * (width / cols)
        const py = y + Math.random() * (height / rows)
        points.push({
          x: px,
          originX: px,
          y: py,
          originY: py,
          closest: [],
          circle: null,
          active: 0
        })
      }
    }

    // Найти 5 ближайших точек для каждой
    for (let i = 0; i < points.length; i++) {
      const closest = []
      const p1 = points[i]
      
      for (let j = 0; j < points.length; j++) {
        if (i === j) continue
        const p2 = points[j]
        
        let placed = false
        
        for (let k = 0; k < 5; k++) {
          if (!placed && closest[k] === undefined) {
            closest[k] = p2
            placed = true
          }
        }
        
        for (let k = 0; k < 5; k++) {
          if (!placed && getDistance(p1, p2) < getDistance(p1, closest[k])) {
            closest[k] = p2
            placed = true
          }
        }
      }
      
      p1.closest = closest
    }

    // Создать круги для точек
    for (let i = 0; i < points.length; i++) {
      const circle = new Circle(
        points[i],
        2 + Math.random() * 2,
        'rgba(255,255,255,0.3)'
      )
      points[i].circle = circle
    }

    pointsRef.current = points

    // Запустить анимацию смещения точек
    for (let i = 0; i < points.length; i++) {
      shiftPoint(points[i], points)
    }

    // Основной цикл анимации
    const animate = () => {
      ctx.clearRect(0, 0, width, height)
      
      const target = targetRef.current
      
      for (let i = 0; i < points.length; i++) {
        const p = points[i]
        const dist = Math.abs(getDistance(target, p))
        
        if (dist < 4000) {
          p.active = 0.3
          if (p.circle) p.circle.active = 0.6
        } else if (dist < 20000) {
          p.active = 0.1
          if (p.circle) p.circle.active = 0.3
        } else if (dist < 40000) {
          p.active = 0.02
          if (p.circle) p.circle.active = 0.1
        } else {
          p.active = 0
          if (p.circle) p.circle.active = 0
        }

        drawLines(ctx, p)
        if (p.circle) p.circle.draw(ctx, p.circle.active)
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    // Обработчики событий
    const handleMouseMove = (e) => {
      targetRef.current = { x: e.clientX, y: e.clientY }
    }

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width
      canvas.height = height
      dimensionsRef.current = { width, height }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('resize', handleResize)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
    }
  }, [shiftPoint])

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none ${className} animated-background-canvas`}
    />
  )
}

export default AnimatedBackground

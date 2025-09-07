"use client"

import { useEffect, useState, memo } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"

interface AnimatedValueProps {
  value: number
  previousValue?: number
  formatter?: (value: number) => string
  className?: string
  showTrend?: boolean
  isChanged?: boolean
}

export const AnimatedValue = memo(function AnimatedValue({
  value,
  previousValue,
  formatter = (v) => v.toString(),
  className = "",
  showTrend = false,
  isChanged = false,
}: AnimatedValueProps) {
  const [displayValue, setDisplayValue] = useState(value)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    if (previousValue !== undefined && previousValue !== value) {
      setIsAnimating(true)

      // Animate the value change
      const startValue = previousValue
      const endValue = value
      const duration = 1000 // 1 second animation
      const startTime = Date.now()

      const animate = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)

        // Easing function for smooth animation
        const easeOutCubic = 1 - Math.pow(1 - progress, 3)

        const currentValue = startValue + (endValue - startValue) * easeOutCubic
        setDisplayValue(currentValue)

        if (progress < 1) {
          requestAnimationFrame(animate)
        } else {
          setIsAnimating(false)
        }
      }

      requestAnimationFrame(animate)
    } else {
      setDisplayValue(value)
    }
  }, [value, previousValue])

  const getTrendIcon = () => {
    if (!showTrend || previousValue === undefined) return null

    if (value > previousValue) {
      return <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
    } else if (value < previousValue) {
      return <TrendingDown className="h-3 w-3 text-red-600 dark:text-red-400" />
    }
    return null
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <span
        className={`transition-all duration-300 ${isAnimating ? "scale-105 font-bold" : ""} ${
          isChanged ? "bg-yellow-100 dark:bg-yellow-900/20 px-1 rounded" : ""
        }`}
      >
        {formatter(displayValue)}
      </span>
      {getTrendIcon()}
    </div>
  )
})

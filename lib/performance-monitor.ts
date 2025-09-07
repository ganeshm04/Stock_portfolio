"use client"

export class PerformanceMonitor {
  private static metrics = new Map<string, number[]>()
  private static observers = new Map<string, PerformanceObserver>()

  /**
   * Start monitoring a performance metric
   */
  static startTimer(label: string): () => void {
    const startTime = performance.now()

    return () => {
      const endTime = performance.now()
      const duration = endTime - startTime

      if (!this.metrics.has(label)) {
        this.metrics.set(label, [])
      }

      const measurements = this.metrics.get(label)!
      measurements.push(duration)

      // Keep only last 100 measurements
      if (measurements.length > 100) {
        measurements.shift()
      }

      // Log slow operations (> 100ms)
      if (duration > 100) {
        console.warn(`[Performance] Slow operation: ${label} took ${duration.toFixed(2)}ms`)
      }
    }
  }

  /**
   * Get performance statistics for a metric
   */
  static getStats(label: string): { avg: number; min: number; max: number; count: number } | null {
    const measurements = this.metrics.get(label)
    if (!measurements || measurements.length === 0) return null

    const avg = measurements.reduce((sum, val) => sum + val, 0) / measurements.length
    const min = Math.min(...measurements)
    const max = Math.max(...measurements)

    return { avg, min, max, count: measurements.length }
  }

  /**
   * Monitor React component render times
   */
  static monitorComponent(componentName: string) {
    return {
      onRenderStart: () => this.startTimer(`${componentName}-render`),
      onRenderEnd: (endTimer: () => void) => endTimer(),
    }
  }

  /**
   * Monitor API call performance
   */
  static monitorApiCall(endpoint: string) {
    return this.startTimer(`api-${endpoint}`)
  }

  /**
   * Get all performance metrics
   */
  static getAllStats(): Record<string, ReturnType<typeof PerformanceMonitor.getStats>> {
    const stats: Record<string, ReturnType<typeof PerformanceMonitor.getStats>> = {}

    for (const [label] of this.metrics) {
      stats[label] = this.getStats(label)
    }

    return stats
  }

  /**
   * Clear all metrics
   */
  static clear(): void {
    this.metrics.clear()
    this.observers.forEach((observer) => observer.disconnect())
    this.observers.clear()
  }

  /**
   * Monitor memory usage
   */
  static getMemoryUsage(): { used: number; total: number; percentage: number } | null {
    if ("memory" in performance) {
      const memory = (performance as any).memory
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        percentage: (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100,
      }
    }
    return null
  }
}

/**
 * React hook for monitoring component performance
 */
export function usePerformanceMonitor(componentName: string) {
  const monitor = PerformanceMonitor.monitorComponent(componentName)

  return {
    startRender: monitor.onRenderStart,
    endRender: monitor.onRenderEnd,
    getStats: () => PerformanceMonitor.getStats(`${componentName}-render`),
  }
}

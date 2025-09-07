"use client"

export class CacheManager {
  private static cache = new Map<string, { data: any; timestamp: number; ttl: number }>()
  private static maxSize = 100 // Maximum cache entries
  private static cleanupInterval: NodeJS.Timeout | null = null

  /**
   * Initialize cache manager with cleanup
   */
  static init(): void {
    if (this.cleanupInterval) return

    // Clean up expired entries every 30 seconds
    this.cleanupInterval = setInterval(() => {
      this.cleanup()
    }, 30000)
  }

  /**
   * Set cache entry with TTL
   */
  static set(key: string, data: any, ttl = 300000): void {
    // Default 5 minutes
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value
      if (oldestKey) {
        this.cache.delete(oldestKey)
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    })
  }

  /**
   * Get cache entry
   */
  static get<T>(key: string): T | null {
    const entry = this.cache.get(key)

    if (!entry) return null

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  /**
   * Check if key exists and is valid
   */
  static has(key: string): boolean {
    const entry = this.cache.get(key)

    if (!entry) return false

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  /**
   * Delete cache entry
   */
  static delete(key: string): boolean {
    return this.cache.delete(key)
  }

  /**
   * Clear all cache
   */
  static clear(): void {
    this.cache.clear()
  }

  /**
   * Clean up expired entries
   */
  static cleanup(): void {
    const now = Date.now()
    const keysToDelete: string[] = []

    for (const [key, entry] of this.cache) {
      if (now - entry.timestamp > entry.ttl) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach((key) => this.cache.delete(key))

    if (keysToDelete.length > 0) {
      console.log(`[Cache] Cleaned up ${keysToDelete.length} expired entries`)
    }
  }

  /**
   * Get cache statistics
   */
  static getStats(): { size: number; maxSize: number; hitRate: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: 0, // Would need hit/miss tracking for accurate rate
    }
  }

  /**
   * Destroy cache manager
   */
  static destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
    this.clear()
  }
}

/**
 * React hook for caching with automatic cleanup
 */
export function useCache<T>(key: string, fetcher: () => Promise<T>, ttl = 300000) {
  const getCachedData = (): T | null => {
    return CacheManager.get<T>(key)
  }

  const setCachedData = (data: T): void => {
    CacheManager.set(key, data, ttl)
  }

  const invalidateCache = (): void => {
    CacheManager.delete(key)
  }

  return {
    getCachedData,
    setCachedData,
    invalidateCache,
    hasCache: () => CacheManager.has(key),
  }
}

// Initialize cache manager
if (typeof window !== "undefined") {
  CacheManager.init()
}

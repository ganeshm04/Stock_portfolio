"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import type { PortfolioData } from "@/types/portfolio"
import { ApiService } from "@/lib/api-service"
import { PortfolioCalculator } from "@/lib/portfolio-calculations"
import { generateMockPortfolioData } from "@/lib/mock-data"

export interface UsePortfolioDataReturn {
  portfolioData: PortfolioData | null
  isLoading: boolean
  error: string | null
  lastUpdated: Date | null
  refreshData: () => Promise<void>
  isRefreshing: boolean
  connectionStatus: "connected" | "disconnected" | "reconnecting"
  pauseUpdates: () => void
  resumeUpdates: () => void
  isPaused: boolean
  retryCount: number
  changedStocks: Set<string>
}

export function usePortfolioData(autoRefresh = true, refreshInterval = 15000): UsePortfolioDataReturn {
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "reconnecting">("connected")
  const [isPaused, setIsPaused] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [changedStocks, setChangedStocks] = useState<Set<string>>(new Set())

  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const maxRetries = 3
  const retryDelay = 5000 // 5 seconds

  const refreshData = useCallback(async () => {
    if (isPaused) return

    try {
      setIsRefreshing(true)
      setConnectionStatus("reconnecting")
      setError(null)

      // Start with mock data if no portfolio exists
      if (!portfolioData) {
        const mockData = generateMockPortfolioData()
        setPortfolioData(mockData)
        setLastUpdated(new Date())
        setConnectionStatus("connected")
        setRetryCount(0)
        return
      }

      // Update with real API data
      const currentStocks = portfolioData.stocks
      const updateResponse = await ApiService.updatePortfolioData(currentStocks)

      if (updateResponse.success && updateResponse.data) {
        // Detect which stocks have changed
        const newChangedStocks = new Set<string>()
        updateResponse.data.forEach((newStock) => {
          const oldStock = currentStocks.find((s) => s.id === newStock.id)
          if (oldStock && (oldStock.cmp !== newStock.cmp || oldStock.presentValue !== newStock.presentValue)) {
            newChangedStocks.add(newStock.id)
          }
        })

        // Recalculate portfolio with updated stock data
        const updatedPortfolioData = PortfolioCalculator.generatePortfolioData(updateResponse.data)
        setPortfolioData(updatedPortfolioData)
        setLastUpdated(new Date())
        setConnectionStatus("connected")
        setRetryCount(0)
        setChangedStocks(newChangedStocks)

        // Clear changed stocks after 3 seconds
        setTimeout(() => setChangedStocks(new Set()), 3000)
      } else {
        throw new Error(updateResponse.error || "Failed to update portfolio data")
      }
    } catch (err) {
      console.error("Error refreshing portfolio data:", err)
      const errorMessage = err instanceof Error ? err.message : "Failed to refresh data"

      if (retryCount < maxRetries) {
        setConnectionStatus("reconnecting")
        setRetryCount((prev) => prev + 1)

        // Retry after delay
        retryTimeoutRef.current = setTimeout(() => {
          refreshData()
        }, retryDelay)
      } else {
        setConnectionStatus("disconnected")
        setError(`${errorMessage} (Max retries exceeded)`)
      }
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [portfolioData, isPaused, retryCount])

  const pauseUpdates = useCallback(() => {
    setIsPaused(true)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current)
      retryTimeoutRef.current = null
    }
  }, [])

  const resumeUpdates = useCallback(() => {
    setIsPaused(false)
    setRetryCount(0)
    setError(null)
  }, [])

  // Initial data load
  useEffect(() => {
    refreshData()
  }, []) // Only run on mount

  useEffect(() => {
    if (!autoRefresh || refreshInterval <= 0 || isPaused) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    intervalRef.current = setInterval(() => {
      if (!isRefreshing && !isPaused) {
        refreshData()
      }
    }, refreshInterval)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [autoRefresh, refreshInterval, isRefreshing, isPaused, refreshData])

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current)
      }
    }
  }, [])

  return {
    portfolioData,
    isLoading,
    error,
    lastUpdated,
    refreshData,
    isRefreshing,
    connectionStatus,
    pauseUpdates,
    resumeUpdates,
    isPaused,
    retryCount,
    changedStocks,
  }
}

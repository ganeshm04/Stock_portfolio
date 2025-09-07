import type { Stock, PriceUpdate, EarningsData, ApiResponse } from "@/types/portfolio"

export class ApiService {
  private static readonly BASE_URL = "/api"
  private static readonly CACHE_DURATION = 15000 // 15 seconds cache
  private static cache = new Map<string, { data: any; timestamp: number }>()

  /**
   * Generic fetch with error handling and caching
   */
  private static async fetchWithCache<T>(
    endpoint: string,
    options?: RequestInit,
    cacheKey?: string,
  ): Promise<ApiResponse<T>> {
    try {
      // Check cache first
      if (cacheKey && this.cache.has(cacheKey)) {
        const cached = this.cache.get(cacheKey)!
        if (Date.now() - cached.timestamp < this.CACHE_DURATION) {
          return { success: true, data: cached.data }
        }
      }

      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
        },
        ...options,
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Cache successful responses
      if (cacheKey && data.success) {
        this.cache.set(cacheKey, { data: data.data, timestamp: Date.now() })
      }

      return data
    } catch (error) {
      console.error(`API Error for ${endpoint}:`, error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }
    }
  }

  /**
   * Fetch current market prices from Yahoo Finance
   */
  static async fetchStockPrices(symbols: string[]): Promise<ApiResponse<PriceUpdate[]>> {
    const cacheKey = `prices_${symbols.join(",")}`
    return this.fetchWithCache<PriceUpdate[]>(
      "/stock-prices",
      {
        method: "POST",
        body: JSON.stringify({ symbols }),
      },
      cacheKey,
    )
  }

  /**
   * Fetch P/E ratios and earnings data from Google Finance
   */
  static async fetchEarningsData(symbols: string[]): Promise<ApiResponse<EarningsData[]>> {
    const cacheKey = `earnings_${symbols.join(",")}`
    return this.fetchWithCache<EarningsData[]>(
      "/earnings-data",
      {
        method: "POST",
        body: JSON.stringify({ symbols }),
      },
      cacheKey,
    )
  }

  /**
   * Fetch complete stock data (prices + earnings)
   */
  static async fetchCompleteStockData(symbols: string[]): Promise<{
    prices: ApiResponse<PriceUpdate[]>
    earnings: ApiResponse<EarningsData[]>
  }> {
    // Fetch both price and earnings data in parallel
    const [pricesResponse, earningsResponse] = await Promise.all([
      this.fetchStockPrices(symbols),
      this.fetchEarningsData(symbols),
    ])

    return {
      prices: pricesResponse,
      earnings: earningsResponse,
    }
  }

  /**
   * Update portfolio with latest market data
   */
  static async updatePortfolioData(stocks: Stock[]): Promise<ApiResponse<Stock[]>> {
    try {
      const symbols = stocks.map((stock) => stock.symbol)
      const { prices, earnings } = await this.fetchCompleteStockData(symbols)

      if (!prices.success && !earnings.success) {
        return {
          success: false,
          error: "Failed to fetch both price and earnings data",
        }
      }

      // Create maps for quick lookup
      const priceMap = new Map<string, PriceUpdate>()
      const earningsMap = new Map<string, EarningsData>()

      if (prices.success && prices.data) {
        prices.data.forEach((update) => priceMap.set(update.symbol, update))
      }

      if (earnings.success && earnings.data) {
        earnings.data.forEach((data) => earningsMap.set(data.symbol, data))
      }

      // Update stocks with new data
      const updatedStocks = stocks.map((stock) => {
        const priceUpdate = priceMap.get(stock.symbol)
        const earningsUpdate = earningsMap.get(stock.symbol)

        let updatedStock = { ...stock }

        // Update price data
        if (priceUpdate) {
          updatedStock = {
            ...updatedStock,
            cmp: priceUpdate.cmp,
            dayChange: priceUpdate.dayChange,
            dayChangePercentage: priceUpdate.dayChangePercentage,
            volume: priceUpdate.volume,
            lastUpdated: priceUpdate.timestamp,
          }

          // Recalculate derived values
          updatedStock.presentValue = updatedStock.cmp * updatedStock.quantity
          updatedStock.gainLoss = updatedStock.presentValue - updatedStock.investment
          updatedStock.gainLossPercentage =
            updatedStock.investment > 0 ? (updatedStock.gainLoss / updatedStock.investment) * 100 : 0
        }

        // Update earnings data
        if (earningsUpdate) {
          updatedStock = {
            ...updatedStock,
            peRatio: earningsUpdate.peRatio,
            latestEarnings: earningsUpdate.latestEarnings,
            marketCap: earningsUpdate.marketCap,
          }
        }

        return updatedStock
      })

      return { success: true, data: updatedStocks }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to update portfolio data",
      }
    }
  }

  /**
   * Clear API cache
   */
  static clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    }
  }
}

/**
 * Rate limiter for API calls
 */
export class RateLimiter {
  private static requests = new Map<string, number[]>()
  private static readonly MAX_REQUESTS_PER_MINUTE = 60

  static canMakeRequest(identifier: string): boolean {
    const now = Date.now()
    const requests = this.requests.get(identifier) || []

    // Remove requests older than 1 minute
    const recentRequests = requests.filter((timestamp) => now - timestamp < 60000)

    if (recentRequests.length >= this.MAX_REQUESTS_PER_MINUTE) {
      return false
    }

    // Add current request
    recentRequests.push(now)
    this.requests.set(identifier, recentRequests)

    return true
  }

  static getRemainingRequests(identifier: string): number {
    const requests = this.requests.get(identifier) || []
    const now = Date.now()
    const recentRequests = requests.filter((timestamp) => now - timestamp < 60000)

    return Math.max(0, this.MAX_REQUESTS_PER_MINUTE - recentRequests.length)
  }
}

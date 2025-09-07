import type { Stock, PortfolioData, PortfolioMetrics, SectorSummary, Sector } from "@/types/portfolio"

export class PortfolioCalculator {
  /**
   * Calculate derived values for a stock (investment, present value, gain/loss, etc.)
   */
  static calculateStockMetrics(stock: Partial<Stock>): Partial<Stock> {
    const investment = (stock.purchasePrice || 0) * (stock.quantity || 0)
    const presentValue = (stock.cmp || 0) * (stock.quantity || 0)
    const gainLoss = presentValue - investment
    const gainLossPercentage = investment > 0 ? (gainLoss / investment) * 100 : 0

    return {
      ...stock,
      investment,
      presentValue,
      gainLoss,
      gainLossPercentage,
    }
  }

  /**
   * Calculate portfolio percentages for all stocks
   */
  static calculatePortfolioPercentages(stocks: Stock[]): Stock[] {
    const totalInvestment = stocks.reduce((sum, stock) => sum + stock.investment, 0)

    return stocks.map((stock) => ({
      ...stock,
      portfolioPercentage: totalInvestment > 0 ? (stock.investment / totalInvestment) * 100 : 0,
    }))
  }

  /**
   * Generate sector summaries from stocks
   */
  static generateSectorSummaries(stocks: Stock[]): SectorSummary[] {
    const sectorMap = new Map<Sector, Stock[]>()

    stocks.forEach((stock) => {
      if (!sectorMap.has(stock.sector)) {
        sectorMap.set(stock.sector, [])
      }
      sectorMap.get(stock.sector)!.push(stock)
    })

    return Array.from(sectorMap.entries()).map(([sector, sectorStocks]) => {
      const totalInvestment = sectorStocks.reduce((sum, stock) => sum + stock.investment, 0)
      const totalPresentValue = sectorStocks.reduce((sum, stock) => sum + stock.presentValue, 0)
      const gainLoss = totalPresentValue - totalInvestment

      return {
        sector,
        totalInvestment,
        totalPresentValue,
        gainLoss,
        stocks: sectorStocks,
      }
    })
  }

  /**
   * Calculate comprehensive portfolio metrics
   */
  static calculatePortfolioMetrics(stocks: Stock[], sectorSummaries: SectorSummary[]): PortfolioMetrics {
    const totalInvestment = stocks.reduce((sum, stock) => sum + stock.investment, 0)
    const totalPresentValue = stocks.reduce((sum, stock) => sum + stock.presentValue, 0)
    const totalGainLoss = totalPresentValue - totalInvestment
    const totalGainLossPercentage = totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0

    // Find best and worst performers
    const bestPerformer = stocks.reduce(
      (best, stock) => (!best || stock.gainLossPercentage > best.gainLossPercentage ? stock : best),
      null as Stock | null,
    )

    const worstPerformer = stocks.reduce(
      (worst, stock) => (!worst || stock.gainLossPercentage < worst.gainLossPercentage ? stock : worst),
      null as Stock | null,
    )

    // Find top performing sector
    const topSector = sectorSummaries.reduce(
      (top, sector) => {
        const sectorGainLossPercentage =
          sector.totalInvestment > 0 ? (sector.gainLoss / sector.totalInvestment) * 100 : 0
        const topGainLossPercentage =
          top && top.totalInvestment > 0 ? (top.gainLoss / top.totalInvestment) * 100 : Number.NEGATIVE_INFINITY

        return sectorGainLossPercentage > topGainLossPercentage ? sector : top
      },
      null as SectorSummary | null,
    )

    // Calculate diversification score (higher is more diversified)
    const diversificationScore = this.calculateDiversificationScore(sectorSummaries, totalInvestment)

    return {
      totalInvestment,
      totalPresentValue,
      totalGainLoss,
      totalGainLossPercentage,
      bestPerformer,
      worstPerformer,
      topSector,
      diversificationScore,
    }
  }

  /**
   * Calculate diversification score based on sector distribution
   */
  private static calculateDiversificationScore(sectorSummaries: SectorSummary[], totalInvestment: number): number {
    if (totalInvestment === 0 || sectorSummaries.length === 0) return 0

    // Calculate Herfindahl-Hirschman Index (HHI) for diversification
    const hhi = sectorSummaries.reduce((sum, sector) => {
      const sectorWeight = sector.totalInvestment / totalInvestment
      return sum + sectorWeight * sectorWeight
    }, 0)

    // Convert HHI to a 0-100 diversification score (lower HHI = higher diversification)
    // Perfect diversification (equal weights) would have HHI = 1/n where n is number of sectors
    const maxSectors = 10 // Maximum realistic number of sectors
    const perfectHHI = 1 / Math.min(sectorSummaries.length, maxSectors)
    const diversificationScore = Math.max(0, Math.min(100, ((1 - hhi) / (1 - perfectHHI)) * 100))

    return Math.round(diversificationScore)
  }

  /**
   * Update stock prices and recalculate all metrics
   */
  static updateStockPrices(stocks: Stock[], priceUpdates: Map<string, number>): Stock[] {
    return stocks.map((stock) => {
      const newPrice = priceUpdates.get(stock.symbol)
      if (newPrice !== undefined) {
        const updatedStock = { ...stock, cmp: newPrice, lastUpdated: new Date() }
        return this.calculateStockMetrics(updatedStock) as Stock
      }
      return stock
    })
  }

  /**
   * Generate complete portfolio data with all calculations
   */
  static generatePortfolioData(stocks: Stock[]): PortfolioData {
    // Calculate all stock metrics
    const calculatedStocks = stocks.map((stock) => this.calculateStockMetrics(stock) as Stock)

    // Calculate portfolio percentages
    const stocksWithPercentages = this.calculatePortfolioPercentages(calculatedStocks)

    // Generate sector summaries
    const sectorSummaries = this.generateSectorSummaries(stocksWithPercentages)

    // Calculate portfolio metrics
    const metrics = this.calculatePortfolioMetrics(stocksWithPercentages, sectorSummaries)

    return {
      stocks: stocksWithPercentages,
      sectorSummaries,
      metrics,
      lastUpdated: new Date(),
    }
  }
}

/**
 * Utility functions for formatting and validation
 */
export class PortfolioUtils {
  /**
   * Format currency values
   */
  static formatCurrency(value: number, currency = "INR"): string {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  /**
   * Format percentage values
   */
  static formatPercentage(value: number, decimals = 2): string {
    return `${value >= 0 ? "+" : ""}${value.toFixed(decimals)}%`
  }

  /**
   * Format large numbers with appropriate suffixes
   */
  static formatLargeNumber(value: number): string {
    if (value >= 1e9) return `₹${(value / 1e9).toFixed(2)}B`
    if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)}Cr`
    if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)}L`
    return this.formatCurrency(value)
  }

  /**
   * Validate stock data
   */
  static validateStock(stock: Partial<Stock>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!stock.particulars?.trim()) errors.push("Stock name is required")
    if (!stock.symbol?.trim()) errors.push("Stock symbol is required")
    if (!stock.purchasePrice || stock.purchasePrice <= 0) errors.push("Purchase price must be positive")
    if (!stock.quantity || stock.quantity <= 0) errors.push("Quantity must be positive")
    if (!stock.cmp || stock.cmp <= 0) errors.push("Current market price must be positive")
    if (!stock.sector) errors.push("Sector is required")
    if (!stock.exchange) errors.push("Exchange is required")

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  /**
   * Get color class for gain/loss display
   */
  static getGainLossColorClass(value: number): string {
    if (value > 0) return "text-green-600 dark:text-green-400"
    if (value < 0) return "text-red-600 dark:text-red-400"
    return "text-muted-foreground"
  }

  /**
   * Get background color class for gain/loss display
   */
  static getGainLossBgColorClass(value: number): string {
    if (value > 0) return "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
    if (value < 0) return "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800"
    return "bg-muted/50"
  }
}
